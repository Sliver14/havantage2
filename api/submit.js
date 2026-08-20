const { neon } = require('@neondatabase/serverless');
const nodemailer = require('nodemailer');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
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

    const sql = neon(dbUrl);

    // Map each formType to its respective table structure and insert the record
    if (formType === 'newsletter') {
      const email = data.newsletter_email;
      if (!email) return res.status(400).json({ error: 'Email is required' });
      await sql`
        INSERT INTO newsletter_subscribers (email)
        VALUES (${email})
        ON CONFLICT (email) DO NOTHING;
      `;
    } else if (formType === 'enrollment') {
      await sql`
        INSERT INTO enrollments (name, email, phone, program, payment_status, payment_reference, message)
        VALUES (${data.name}, ${data.email}, ${data.phone}, ${data.program}, ${data.payment_status}, ${data.payment_reference || null}, ${data.message || null});
      `;
    } else if (formType === 'service-request') {
      await sql`
        INSERT INTO service_requests (name, email, phone, service, message)
        VALUES (${data.name}, ${data.email}, ${data.phone || null}, ${data.service}, ${data.message || null});
      `;
    } else if (formType === 'join-talent') {
      const cvName = file ? file.name : null;
      const cvData = file ? file.base64 : null;
      await sql`
        INSERT INTO talent_network (name, email, phone, talent_area, experience, location, work_preference, availability, profile_link, cv_name, cv_data, profile)
        VALUES (${data.name}, ${data.email}, ${data.phone || null}, ${data.talent_area}, ${data.experience}, ${data.location || null}, ${data.work_preference || null}, ${data.availability || null}, ${data.profile_link || null}, ${cvName}, ${cvData}, ${data.profile || null});
      `;
    } else if (formType === 'hire-talent') {
      const briefName = file ? file.name : null;
      const briefData = file ? file.base64 : null;
      await sql`
        INSERT INTO talent_requests (name, email, organisation, role, engagement_type, work_arrangement, message, role_brief_name, role_brief_data)
        VALUES (${data.name}, ${data.email}, ${data.organisation || null}, ${data.role}, ${data.engagement_type || null}, ${data.work_arrangement || null}, ${data.message || null}, ${briefName}, ${briefData});
      `;
    } else if (formType === 'contact') {
      await sql`
        INSERT INTO contacts (name, email, phone, interest, message)
        VALUES (${data.name}, ${data.email}, ${data.phone || null}, ${data.interest || null}, ${data.message || null});
      `;
    } else {
      return res.status(400).json({ error: `Unknown form type: ${formType}` });
    }

    console.log(`Saved ${formType} submission to database successfully.`);

    // Send email notification via Nodemailer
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
            This submission has been saved securely to the Neon database.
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
      console.log(`Sent email notification via Nodemailer for ${formType} submission.`);
    } else {
      console.warn('Nodemailer SMTP environment variables are missing. Skipping email send.');
    }

    return res.status(200).json({ success: true, message: 'Submission saved successfully' });

  } catch (error) {
    console.error('Error handling form submission:', error);
    return res.status(500).json({ error: 'Internal Server Error', message: error.message });
  }
};
