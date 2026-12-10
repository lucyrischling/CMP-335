// W3Schools step 4: CREATE — insert one record, then many records
// Run: npm run insert
const { connectDatabase } = require('../db');

const con = connectDatabase();

con.connect(function (err) {
    if (err) throw err;
    console.log('Connected!');

    // insert one record — the ? placeholders keep the values safe (no SQL injection)
    const one = 'INSERT INTO customers (name, address) VALUES (?, ?)';
    con.query(one, ['Company Inc', 'Highway 37'], function (err, result) {
        if (err) throw err;
        console.log('1 record inserted, ID: ' + result.insertId);

        // insert multiple records at once — note the VALUES ? and the nested array
        const many = 'INSERT INTO customers (name, address) VALUES ?';
        const values = [
            ['John', 'Highway 71'],
            ['Peter', 'Lowstreet 4'],
            ['Amy', 'Apple st 652'],
            ['Hannah', 'Mountain 21'],
            ['Michael', 'Valley 345'],
            ['Sandy', 'Ocean blvd 2'],
            ['Betty', 'Green Grass 1'],
            ['Richard', 'Sky st 331'],
            ['Susan', 'One way 98'],
            ['Vicky', 'Yellow Garden 2'],
            ['Ben', 'Park Lane 38'],
            ['William', 'Central st 954'],
            ['Chuck', 'Main Road 989'],
            ['Viola', 'Sideway 1633'],
        ];

        con.query(many, [values], function (err, result) {
            if (err) throw err;
            console.log('Number of records inserted: ' + result.affectedRows);
            con.end();
        });
    });
});
