// Shared MySQL settings — they come from the .env file in this folder
// (copy .env.example to .env and add your password)
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mysql = require('mysql2');

const settings = {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
};

const DB_NAME = process.env.DB_NAME || 'mydb';

// connection to the MySQL server (used before the database exists)
function connectServer() {
    return mysql.createConnection(settings);
}

// connection to the mydb database (used by every other step)
function connectDatabase() {
    return mysql.createConnection({ ...settings, database: DB_NAME });
}

module.exports = { connectServer, connectDatabase, settings, DB_NAME };
