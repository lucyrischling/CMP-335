// MySQL connection pool — settings come from the .env file in the project folder
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mysql = require('mysql2/promise');

if (!process.env.DB_PASSWORD) {
  console.warn('DB_PASSWORD is not set. Copy .env.example to .env and add your MySQL password.');
}

const settings = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'college_registration',
  allowPublicKeyRetrieval: true,
};

const pool = mysql.createPool({ ...settings, waitForConnections: true, connectionLimit: 10 });

module.exports = pool;
module.exports.settings = settings;
