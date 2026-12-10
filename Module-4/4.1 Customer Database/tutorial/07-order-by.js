// W3Schools step 7: sort the results (ORDER BY and ORDER BY DESC)
// Run: npm run order-by
const { connectDatabase } = require('../db');

const con = connectDatabase();

con.connect(function (err) {
    if (err) throw err;

    con.query('SELECT * FROM customers ORDER BY name', function (err, result) {
        if (err) throw err;
        console.log('Sorted A-Z by name:');
        console.table(result);

        con.query('SELECT * FROM customers ORDER BY name DESC', function (err, result) {
            if (err) throw err;
            console.log('Sorted Z-A by name:');
            console.table(result);
            con.end();
        });
    });
});
