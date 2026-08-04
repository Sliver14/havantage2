const { neon } = require('@neondatabase/serverless');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  console.error('Error: DATABASE_URL is not defined in the environment or .env file');
  process.exit(1);
}

const sql = neon(dbUrl);

async function sync() {
  console.log('Resetting and syncing database schema...');
  try {
    // 1. Drop existing tables if they exist (Reset allowed)
    console.log('Dropping existing tables...');
    await sql`DROP TABLE IF EXISTS enrollments CASCADE;`;
    await sql`DROP TABLE IF EXISTS service_requests CASCADE;`;
    await sql`DROP TABLE IF EXISTS talent_network CASCADE;`;
    await sql`DROP TABLE IF EXISTS talent_requests CASCADE;`;
    await sql`DROP TABLE IF EXISTS contacts CASCADE;`;
    await sql`DROP TABLE IF EXISTS newsletter_subscribers CASCADE;`;
    await sql`DROP TABLE IF EXISTS submissions CASCADE;`;

    // 2. Create newsletter_subscribers table
    console.log('Creating newsletter_subscribers table...');
    await sql`
      CREATE TABLE newsletter_subscribers (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // 3. Create enrollments table
    console.log('Creating enrollments table...');
    await sql`
      CREATE TABLE enrollments (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        program VARCHAR(255) NOT NULL,
        payment_status VARCHAR(100) NOT NULL,
        payment_reference VARCHAR(255),
        message TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // 4. Create service_requests table
    console.log('Creating service_requests table...');
    await sql`
      CREATE TABLE service_requests (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(50),
        service VARCHAR(255) NOT NULL,
        message TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // 5. Create talent_network table
    console.log('Creating talent_network table...');
    await sql`
      CREATE TABLE talent_network (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(50),
        talent_area VARCHAR(255) NOT NULL,
        experience VARCHAR(100) NOT NULL,
        location VARCHAR(255),
        work_preference VARCHAR(100),
        availability VARCHAR(255),
        profile_link TEXT,
        cv_name VARCHAR(255),
        cv_data TEXT,
        profile TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // 6. Create talent_requests table
    console.log('Creating talent_requests table...');
    await sql`
      CREATE TABLE talent_requests (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        organisation VARCHAR(255),
        role VARCHAR(255) NOT NULL,
        engagement_type VARCHAR(100),
        work_arrangement VARCHAR(100),
        message TEXT,
        role_brief_name VARCHAR(255),
        role_brief_data TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // 7. Create contacts table
    console.log('Creating contacts table...');
    await sql`
      CREATE TABLE contacts (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(50),
        interest VARCHAR(255),
        message TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    console.log('Database sync completed successfully!');
  } catch (error) {
    console.error('Failed to sync database schema:', error);
    process.exit(1);
  }
}

sync();
