const { neon } = require('@neondatabase/serverless');
const nodemailer = require('nodemailer');

module.exports = async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(455).json({ error: 'Method Not Allowed' });
  }

  try {
    const { formType, data, file } = req.body;

    if (!formType || !data) {
      return res.status(400).json({ error: 'Missing formType or data' });
    }

    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) {
      console.error('DATABASE_URL environment variable is missing.');
      return res.status(500).json({ error: 'Database configuration missing' });
    }

    // Initialize Neon DB connection
    const sql = neon(dbUrl);

    // Auto-create submissions table if it does not exist
    await sql`
      CREATE TABLE IF NOT EXISTS submissions (
        id SERIAL PRIMARY KEY,
        form_type VARCHAR(50) NOT NULL,
        data JSONB NOT NULL,
        file_name TEXT,
        file_data TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Insert the submission record into Neon DB
    const fileName = file ? file.name : null;
    const fileData = file ? file.base64 : null;
    const serializedData = JSON.stringify(data);

    await sql`
      INSERT INTO submissions (form_type, data, file_name, file_data)
      VALUES (${formType}, ${serializedData}::jsonb, ${fileName}, ${fileData});
    `;

    // Send email notification via Nodemailer if SMTP config is present
    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = process.env.SMTP_PORT;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const notificationEmail = process.env.NOTIFICATION_EMAIL;

    if (smtpHost && smtpUser && smtpPass && notificationEmail) {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: parseInt(smtpPort || '587', 10),
        secure: smtpPort === '465',
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      // Build beautiful HTML email summary of the fields
      let htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px; background-color: #ffffff;">
          <h2 style="color: #1f2937; margin-bottom: 20px; border-bottom: 2px solid #3b82f6; padding-bottom: 10px;">
            New ${formType.replace(/-/g, ' ').toUpperCase()} Submission
          </h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
      `;

      for (const [key, value] of Object.entries(data)) {
        const label = key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        htmlContent += `
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #4b5563; width: 35%;">${label}</td>
            <td style="padding: 10px; border-bottom: 1px solid #f3f4f6; color: #1f2937;">${value}</td>
          </tr>
        `;
      }

      htmlContent += `
          </table>
      `;

      const attachments = [];
      if (file && file.base64) {
        // Base64 format is usually: "data:application/pdf;base64,..."
        const parts = file.base64.split(';base64,');
        const base64Data = parts.pop();
        
        attachments.push({
          filename: file.name,
          content: Buffer.from(base64Data, 'base64'),
          contentType: file.type || 'application/octet-stream'
        });

        htmlContent += `
          <div style="margin-top: 20px; padding: 10px; background-color: #f3f4f6; border-radius: 6px;">
            <strong>Attachment:</strong> ${file.name} (attached to this email)
          </div>
        `;
      }

      htmlContent += `
          <div style="font-size: 12px; color: #9ca3af; margin-top: 30px; text-align: center;">
            This submission has been saved securely to Neon database.
          </div>
        </div>
      `;

      const mailOptions = {
        from: `"Havantage Forms" <${smtpUser}>`,
        to: notificationEmail,
        subject: `New Form Submission: ${formType} from ${data.name || data.email || 'Visitor'}`,
        html: htmlContent,
        attachments: attachments,
      };

      await transporter.sendMail(mailOptions);
    } else {
      console.warn('Nodemailer configuration environment variables are missing. Skipping email send.');
    }

    return res.status(200).json({ success: true, message: 'Submission saved successfully' });

  } catch (error) {
    console.error('Error handling form submission:', error);
    return res.status(500).json({ error: 'Internal Server Error', message: error.message });
  }
};
