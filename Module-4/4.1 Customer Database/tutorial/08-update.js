// W3Schools step 8: UPDATE — change an existing record
// Run: npm run update
const { connectDatabase } = require('../db');

const con = connectDatabase();

con.connect(function (err) {
    if (err) throw err;

    // always use WHERE with UPDATE, or every row gets changed!
    const sql = 'UPDATE customers SET address = ? WHERE address = ?';
    con.query(sql, ['Canyon 123', 'Valley 345'], function (err, result) {
        if (err) throw err;
        console.log(result.affectedRows + ' record(s) updated');
        con.end();
    });
});
