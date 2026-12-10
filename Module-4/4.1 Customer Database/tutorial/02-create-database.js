// W3Schools step 2: create the database
// Run: npm run create-db
const { connectServer, DB_NAME } = require('../db');

const con = connectServer();

con.connect(function (err) {
    if (err) throw err;
    console.log('Connected!');

    // IF NOT EXISTS so running it twice doesn't crash
    con.query('CREATE DATABASE IF NOT EXISTS ' + DB_NAME, function (err, result) {
        if (err) throw err;
        console.log('Database "' + DB_NAME + '" created');
        con.end();
    });
});
