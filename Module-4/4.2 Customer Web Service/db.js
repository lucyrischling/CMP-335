// MySQL connection pool — settings come from the .env file in this folder
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mysql = require('mysql2/promise');

if (!process.env.DB_PASSWORD) {
    console.warn('DB_PASSWORD is not set. Copy .env.example to .env and add your MySQL password.');
}

const settings = {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
};

const DB_NAME = process.env.DB_NAME || 'customerdb';

// a pool reuses connections so every request doesn't open a new one
const pool = mysql.createPool({ ...settings, database: DB_NAME, connectionLimit: 10 });

module.exports = pool;
module.exports.settings = settings;
module.exports.DB_NAME = DB_NAME;
