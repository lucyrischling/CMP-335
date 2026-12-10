// W3Schools step 10: LIMIT and OFFSET (only get some of the rows)
// Run: npm run limit
const { connectDatabase } = require('../db');

const con = connectDatabase();

con.connect(function (err) {
    if (err) throw err;

    con.query('SELECT * FROM customers LIMIT 5', function (err, result) {
        if (err) throw err;
        console.log('First 5 customers:');
        console.table(result);

        // skip the first 2, then take 5 (rows 3-7)
        con.query('SELECT * FROM customers LIMIT 2, 5', function (err, result) {
            if (err) throw err;
            console.log('5 customers starting after the first 2:');
            console.table(result);
            con.end();
        });
    });
});
