// Creates the customerdb database and the customer table, then adds sample customers.
// Run once from the CLI:  npm run setup-db
// Running it again starts the table over with just the sample data.

const mysql = require('mysql2/promise');
const { settings, DB_NAME } = require('../db');

async function setup() {
    // connect to the server (not a database yet) so we can create one
    const con = await mysql.createConnection({ ...settings, multipleStatements: false });

    await con.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
    await con.query(`USE \`${DB_NAME}\``);
    console.log(`Database "${DB_NAME}" ready`);

    await con.query('DROP TABLE IF EXISTS customer');

    // customer_id: unique id (primary key, counts up by itself)
    // name: required
    // email: unique so two customers can't share one
    // phone, city: other fields
    // created_at: filled in by MySQL when the row is added
    await con.query(`
        CREATE TABLE customer (
            customer_id INT AUTO_INCREMENT PRIMARY KEY,
            name        VARCHAR(100) NOT NULL,
            email       VARCHAR(255) NOT NULL UNIQUE,
            phone       VARCHAR(20),
            city        VARCHAR(100),
            created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);
    console.log('Table "customer" created');

    const samples = [
        ['Lucy Rischling', 'lucy@example.com', '402-555-0101', 'Crete'],
        ['Marcus Tran', 'marcus.tran@example.com', '402-555-0144', 'Lincoln'],
        ['Ana Gomez', 'ana.gomez@example.com', '402-555-0178', 'Omaha'],
        ['Priya Patel', 'priya.p@example.com', null, 'Crete'],
        ['Jordan Lee', 'jlee@example.com', '531-555-0190', 'Beatrice'],
    ];
    const [result] = await con.query(
        'INSERT INTO customer (name, email, phone, city) VALUES ?',
        [samples]
    );
    console.log(`${result.affectedRows} sample customers added`);

    await con.end();
}

setup()
    .then(() => process.exit(0))
    .catch(err => {
        console.error('Setup failed:', err.message);
        if (err.code === 'ER_ACCESS_DENIED_ERROR') console.error('Check DB_PASSWORD in your .env file.');
        if (err.code === 'ECONNREFUSED') console.error('Is MySQL running?');
        process.exit(1);
    });
