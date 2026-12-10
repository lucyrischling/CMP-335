// W3Schools step 9: DELETE — remove a record
// Run: npm run delete
const { connectDatabase } = require('../db');

const con = connectDatabase();

con.connect(function (err) {
    if (err) throw err;

    // always use WHERE with DELETE, or every row gets deleted!
    const sql = 'DELETE FROM customers WHERE address = ?';
    con.query(sql, ['Mountain 21'], function (err, result) {
        if (err) throw err;
        console.log('Number of records deleted: ' + result.affectedRows);
        con.end();
    });
});
