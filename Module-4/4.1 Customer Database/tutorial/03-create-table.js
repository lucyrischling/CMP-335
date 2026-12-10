// W3Schools step 3: create the customers table with a primary key
// Run: npm run create-table
const { connectDatabase } = require('../db');

const con = connectDatabase();

con.connect(function (err) {
    if (err) throw err;
    console.log('Connected!');

    // id is the primary key and counts up by itself (AUTO_INCREMENT)
    const sql = `CREATE TABLE IF NOT EXISTS customers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        address VARCHAR(255) NOT NULL
    )`;

    con.query(sql, function (err, result) {
        if (err) throw err;
        console.log('Table "customers" created');
        con.end();
    });
});
