// W3Schools step 6: READ with a filter (WHERE, wildcards, escaped values)
// Run: npm run where
const { connectDatabase } = require('../db');

const con = connectDatabase();

con.connect(function (err) {
    if (err) throw err;

    // exact match
    con.query("SELECT * FROM customers WHERE address = 'Park Lane 38'", function (err, result) {
        if (err) throw err;
        console.log("address = 'Park Lane 38':");
        console.table(result);

        // wildcard: addresses that start with S
        con.query("SELECT * FROM customers WHERE address LIKE 'S%'", function (err, result) {
            if (err) throw err;
            console.log("address LIKE 'S%':");
            console.table(result);

            // value from a user? use a ? placeholder so it's escaped
            const name = 'Amy';
            con.query('SELECT * FROM customers WHERE name = ?', [name], function (err, result) {
                if (err) throw err;
                console.log('name = ' + name + ' (escaped with ?):');
                console.table(result);
                con.end();
            });
        });
    });
});
