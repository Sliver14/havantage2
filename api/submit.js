const { neon } = require('@neondatabase/serverless');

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
    return res.status(200).json({ success: true, message: 'Submission saved successfully' });

  } catch (error) {
    console.error('Error handling form submission:', error);
    return res.status(500).json({ error: 'Internal Server Error', message: error.message });
  }
};
