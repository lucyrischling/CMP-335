// One-time setup: creates the database, tables and sample data from db/schema.sql
// Run from the project folder with:   npm run setup-db
// (No need for the `mysql` command line tool — this uses Node + mysql2.)
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { settings } = require('../config/db');

async function setup() {
  const sql = fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8');

  // Connect to the server WITHOUT a database, because it doesn't exist yet
  const { database, ...serverSettings } = settings;
  let con;
  try {
    con = await mysql.createConnection({ ...serverSettings, multipleStatements: true });
  } catch (err) {
    if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('MySQL said "Access denied": the DB_PASSWORD in your .env file is wrong.');
    } else if (err.code === 'ECONNREFUSED') {
      console.error('Could not reach MySQL. Make sure the MySQL server is running (System Settings → MySQL).');
    } else {
      console.error('Could not connect to MySQL:', err.message);
    }
    process.exit(1);
  }

  await con.query(sql);
  console.log(`Database "${database}" created with tables student, faculty, course, student_course and sample data.`);
  await con.end();
}

setup().catch((err) => {
  console.error('Setup failed:', err.message);
  process.exit(1);
});
