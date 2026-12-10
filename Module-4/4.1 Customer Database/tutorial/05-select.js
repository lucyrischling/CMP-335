// W3Schools step 5: READ — select all records, then only some columns
// Run: npm run select
const { connectDatabase } = require('../db');

const con = connectDatabase();

con.connect(function (err) {
    if (err) throw err;

    con.query('SELECT * FROM customers', function (err, result, fields) {
        if (err) throw err;
        console.log('All customers:');
        console.table(result);

        // only the name and address columns
        con.query('SELECT name, address FROM customers', function (err, result, fields) {
            if (err) throw err;
            console.log('Just name and address:');
            console.table(result);

            // fields describes each column
            console.log('Column names: ' + fields.map(f => f.name).join(', '));
            con.end();
        });
    });
});
