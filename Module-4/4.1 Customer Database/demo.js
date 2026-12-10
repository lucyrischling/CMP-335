// CRUD demonstration — runs Create, Read, Update and Delete on the customers table
// and prints what happened after each step.
// Run: npm run demo   (after npm run create-db and npm run create-table)

const { connectDatabase } = require('./db');

// mysql2's promise version lets us use await instead of nesting callbacks
const con = connectDatabase().promise();

async function main() {
    console.log('=== CRUD demo on the customers table ===\n');

    // CREATE
    const [created] = await con.query(
        'INSERT INTO customers (name, address) VALUES (?, ?)',
        ['Lucy', 'Band Hall 1']
    );
    const id = created.insertId;
    console.log(`CREATE: added Lucy with id ${id}`);
    await showOne(id);

    // READ
    const [all] = await con.query('SELECT * FROM customers ORDER BY id');
    console.log(`READ: the table now has ${all.length} customers`);
    console.table(all);

    // UPDATE
    const [updated] = await con.query(
        'UPDATE customers SET address = ? WHERE id = ?',
        ['Music Building 204', id]
    );
    console.log(`UPDATE: ${updated.affectedRows} row changed`);
    await showOne(id);

    // DELETE
    const [deleted] = await con.query('DELETE FROM customers WHERE id = ?', [id]);
    console.log(`DELETE: ${deleted.affectedRows} row removed`);
    const [check] = await con.query('SELECT * FROM customers WHERE id = ?', [id]);
    console.log(check.length === 0 ? `id ${id} is gone from the table` : 'still there?!');
}

async function showOne(id) {
    const [rows] = await con.query('SELECT * FROM customers WHERE id = ?', [id]);
    console.table(rows);
}

main()
    .catch(err => {
        console.error('Something went wrong:', err.message);
        if (err.code === 'ER_NO_SUCH_TABLE') console.error('Run "npm run create-table" first.');
        if (err.code === 'ER_BAD_DB_ERROR') console.error('Run "npm run create-db" first.');
        if (err.code === 'ER_ACCESS_DENIED_ERROR') console.error('Check DB_PASSWORD in your .env file.');
    })
    .finally(() => con.end());
