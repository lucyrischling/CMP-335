// W3Schools step 12: DROP TABLE — delete a whole table
// Run: npm run drop-table
// Drops the practice tables from the JOIN step. The customers table is kept.
const { connectDatabase } = require('../db');

const con = connectDatabase();

con.connect(function (err) {
    if (err) throw err;

    // IF EXISTS so it doesn't crash if the table is already gone
    con.query('DROP TABLE IF EXISTS users, products', function (err, result) {
        if (err) throw err;
        console.log('Tables "users" and "products" deleted');
        con.end();
    });
});
