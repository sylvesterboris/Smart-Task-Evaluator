import { Client } from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const connectionString = 'postgresql://postgres:Dhunibaba19@db.ukgbdpphsjrssbmndetx.supabase.co:5432/postgres';

async function run() {
  const client = new Client({
    connectionString,
  });

  try {
    await client.connect();
    console.log('Connected to database.');

    // 1. Apply Schema
    const schemaPath = path.join(__dirname, '../supabase/schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    
    // Split by statement to avoid issues with some drivers, though pg usually handles it. 
    // But schema.sql might have multiple statements.
    // Let's just run it as one block first.
    console.log('Applying schema...');
    await client.query(schemaSql);
    console.log('Schema applied successfully.');

    // 2. Debug Auth User
    console.log('Checking auth user status...');
    const res = await client.query("SELECT id, email, email_confirmed_at, last_sign_in_at FROM auth.users WHERE email = 'test@example.com'");
    
    if (res.rows.length > 0) {
      console.log('User found:', res.rows[0]);
    } else {
      console.log('User test@example.com NOT found in auth.users.');
    }

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await client.end();
  }
}

run();
