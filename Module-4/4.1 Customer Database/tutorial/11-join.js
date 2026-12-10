// W3Schools step 11: JOIN two tables (users and their favorite products)
// Run: npm run join
const { connectDatabase } = require('../db');

const con = connectDatabase();

con.connect(function (err) {
    if (err) throw err;

    // set up the two small tables from the tutorial
    const setup = [
        'DROP TABLE IF EXISTS users',
        'DROP TABLE IF EXISTS products',
        'CREATE TABLE products (id INT PRIMARY KEY, name VARCHAR(255))',
        'CREATE TABLE users (id INT PRIMARY KEY, name VARCHAR(255), favorite_product INT)',
        "INSERT INTO products VALUES (154, 'Chocolate Heaven'), (155, 'Tasty Lemons'), (156, 'Vanilla Dreams')",
        "INSERT INTO users VALUES (1, 'John', 154), (2, 'Peter', 154), (3, 'Amy', 155), (4, 'Hannah', NULL), (5, 'Michael', NULL)",
    ];

    runAll(setup, function () {
        // INNER JOIN: only users who have a matching product
        const inner = `SELECT users.name AS user, products.name AS favorite
                       FROM users JOIN products ON users.favorite_product = products.id`;
        con.query(inner, function (err, result) {
            if (err) throw err;
            console.log('INNER JOIN (only matches):');
            console.table(result);

            // LEFT JOIN: every user, even ones without a favorite
            const left = `SELECT users.name AS user, products.name AS favorite
                          FROM users LEFT JOIN products ON users.favorite_product = products.id`;
            con.query(left, function (err, result) {
                if (err) throw err;
                console.log('LEFT JOIN (all users):');
                console.table(result);
                con.end();
            });
        });
    });

    // runs a list of SQL statements one after another
    function runAll(list, done) {
        if (list.length === 0) return done();
        con.query(list[0], function (err) {
            if (err) throw err;
            runAll(list.slice(1), done);
        });
    }
});
