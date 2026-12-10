// Customer REST API — Express + MySQL
// Run: npm start   then use Postman (import customer-api.postman_collection.json)

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const mysql = require('mysql2/promise');
const { settings, DB_NAME } = require('./db');

const app = express();
app.use(express.json());

// a pool reuses connections so every request doesn't open a new one
const pool = mysql.createPool({ ...settings, database: DB_NAME, connectionLimit: 10 });

// ---------- routes ----------

// READ all — optional ?search=  (matches name or address)
app.get('/api/customers', async (req, res, next) => {
    try {
        let sql = 'SELECT * FROM customers';
        const params = [];
        if (req.query.search) {
            sql += ' WHERE name LIKE ? OR address LIKE ?';
            params.push('%' + req.query.search + '%', '%' + req.query.search + '%');
        }
        sql += ' ORDER BY id';
        const [rows] = await pool.query(sql, params);
        res.send(rows);
    } catch (err) {
        next(err);
    }
});

// READ one
app.get('/api/customers/:id', async (req, res, next) => {
    try {
        const [rows] = await pool.query('SELECT * FROM customers WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).send('Customer not found.');
        res.send(rows[0]);
    } catch (err) {
        next(err);
    }
});

// CREATE
app.post('/api/customers', async (req, res, next) => {
    const error = checkCustomer(req.body);
    if (error) return res.status(400).send(error);

    try {
        const { name, address } = req.body;
        const [result] = await pool.query(
            'INSERT INTO customers (name, address) VALUES (?, ?)',
            [name.trim(), address.trim()]
        );
        res.status(201).send({ id: result.insertId, name: name.trim(), address: address.trim() });
    } catch (err) {
        next(err);
    }
});

// UPDATE
app.put('/api/customers/:id', async (req, res, next) => {
    const error = checkCustomer(req.body);
    if (error) return res.status(400).send(error);

    try {
        const { name, address } = req.body;
        const [result] = await pool.query(
            'UPDATE customers SET name = ?, address = ? WHERE id = ?',
            [name.trim(), address.trim(), req.params.id]
        );
        if (result.affectedRows === 0) return res.status(404).send('Customer not found.');
        res.send({ id: Number(req.params.id), name: name.trim(), address: address.trim() });
    } catch (err) {
        next(err);
    }
});

// DELETE
app.delete('/api/customers/:id', async (req, res, next) => {
    try {
        const [rows] = await pool.query('SELECT * FROM customers WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).send('Customer not found.');

        await pool.query('DELETE FROM customers WHERE id = ?', [req.params.id]);
        res.send(rows[0]);
    } catch (err) {
        next(err);
    }
});

// ---------- helpers ----------

// name and address are both required text
function checkCustomer(body) {
    if (!body || typeof body.name !== 'string' || body.name.trim().length < 2) {
        return 'name is required (at least 2 characters).';
    }
    if (typeof body.address !== 'string' || body.address.trim().length < 2) {
        return 'address is required (at least 2 characters).';
    }
    return null;
}

// turns database problems into a clear message instead of crashing
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    console.error(err.message);
    if (err.code === 'ER_ACCESS_DENIED_ERROR' || err.code === 'ECONNREFUSED' || err.code === 'ER_BAD_DB_ERROR') {
        return res.status(500).send('Database connection problem. Check your .env and that MySQL is running.');
    }
    if (err.code === 'ER_NO_SUCH_TABLE') {
        return res.status(500).send('The customers table does not exist yet. Run "npm run create-table".');
    }
    res.status(500).send('Something went wrong on the server.');
});

const port = process.env.PORT || 3050;
app.listen(port, () => console.log(`Customer API listening on port ${port}...`));
