// REST API endpoints for the customer table
// Mounted at /api/customers in server.js

const express = require('express');
const pool = require('../db');

const router = express.Router();

// the columns we send back (everything in the table)
const COLUMNS = 'customer_id, name, email, phone, city, created_at';

// ---------- READ all ----------
// optional filters:  ?city=Crete   ?search=ana  (name or email)
router.get('/', async (req, res, next) => {
    try {
        const where = [];
        const params = [];

        if (req.query.city) {
            where.push('city = ?');
            params.push(req.query.city);
        }
        if (req.query.search) {
            where.push('(name LIKE ? OR email LIKE ?)');
            params.push(`%${req.query.search}%`, `%${req.query.search}%`);
        }

        let sql = `SELECT ${COLUMNS} FROM customer`;
        if (where.length > 0) sql += ' WHERE ' + where.join(' AND ');
        sql += ' ORDER BY customer_id';

        const [rows] = await pool.query(sql, params);
        res.json(rows);
    } catch (err) {
        next(err);
    }
});

// ---------- READ one by id ----------
router.get('/:id', async (req, res, next) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'id must be a positive whole number' });

    try {
        const customer = await findCustomer(id);
        if (!customer) return res.status(404).json({ error: `Customer ${id} not found` });
        res.json(customer);
    } catch (err) {
        next(err);
    }
});

// ---------- CREATE ----------
router.post('/', async (req, res, next) => {
    const { errors, customer } = validateCustomer(req.body);
    if (errors.length > 0) return res.status(400).json({ errors });

    try {
        const [result] = await pool.query(
            'INSERT INTO customer (name, email, phone, city) VALUES (?, ?, ?, ?)',
            [customer.name, customer.email, customer.phone, customer.city]
        );
        // send back the full row (including created_at) with 201 Created
        res.status(201).json(await findCustomer(result.insertId));
    } catch (err) {
        next(err);
    }
});

// ---------- UPDATE by id ----------
router.put('/:id', async (req, res, next) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'id must be a positive whole number' });

    const { errors, customer } = validateCustomer(req.body);
    if (errors.length > 0) return res.status(400).json({ errors });

    try {
        const [result] = await pool.query(
            'UPDATE customer SET name = ?, email = ?, phone = ?, city = ? WHERE customer_id = ?',
            [customer.name, customer.email, customer.phone, customer.city, id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ error: `Customer ${id} not found` });
        res.json(await findCustomer(id));
    } catch (err) {
        next(err);
    }
});

// ---------- DELETE by id ----------
router.delete('/:id', async (req, res, next) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'id must be a positive whole number' });

    try {
        // look it up first so we can send back what was deleted
        const customer = await findCustomer(id);
        if (!customer) return res.status(404).json({ error: `Customer ${id} not found` });

        await pool.query('DELETE FROM customer WHERE customer_id = ?', [id]);
        res.json({ message: `Customer ${id} deleted`, customer });
    } catch (err) {
        next(err);
    }
});

// ---------- helpers ----------

async function findCustomer(id) {
    const [rows] = await pool.query(`SELECT ${COLUMNS} FROM customer WHERE customer_id = ?`, [id]);
    return rows[0];
}

// "12" -> 12, "abc" or "-3" -> null
function parseId(value) {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : null;
}

// checks the body and returns a list of problems plus a cleaned-up customer
function validateCustomer(body) {
    const errors = [];
    body = body || {};

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const city = typeof body.city === 'string' ? body.city.trim() : '';

    if (name === '') errors.push('name is required');
    else if (name.length > 100) errors.push('name must be 100 characters or less');

    if (email === '') errors.push('email is required');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('email must look like name@example.com');

    if (phone !== '' && !/^[0-9()+\-.\s]{7,20}$/.test(phone)) {
        errors.push('phone can only have numbers, spaces and ( ) + - .');
    }

    if (city.length > 100) errors.push('city must be 100 characters or less');

    return {
        errors,
        // empty optional fields are saved as NULL
        customer: { name, email, phone: phone || null, city: city || null },
    };
}

module.exports = router;
