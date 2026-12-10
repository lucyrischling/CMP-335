// W3Schools step 1: connect to the MySQL server
// Run: npm run connect
const { connectServer } = require('../db');

const con = connectServer();

con.connect(function (err) {
    if (err) throw err;
    console.log('Connected!');
    con.end();
});
