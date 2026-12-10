// CMP 335 Module 4 Assignment — Customer back-end web service
// MySQL + Node.js + Express. The UI is Postman.
//
// First time:  npm install   then   npm run setup-db
// Every time:  npm start

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const pool = require('./db');
const customerRoutes = require('./routes/customers');

const app = express();

// read JSON request bodies into req.body
app.use(express.json());

// quick check that the server is up
app.get('/', (req, res) => {
    res.json({ message: 'Customer web service is running', try: 'GET /api/customers' });
});

// all customer endpoints live in routes/customers.js
app.use('/api/customers', customerRoutes);

// any other URL
app.use((req, res) => {
    res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
});

// one place that turns errors into clear JSON responses
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Request body is not valid JSON' });
    }

    console.error(err.message);

    switch (err.code) {
        case 'ER_DUP_ENTRY':
            return res.status(409).json({ error: 'A customer with that email already exists' });
        case 'ER_NO_SUCH_TABLE':
            return res.status(500).json({ error: 'The customer table does not exist. Run "npm run setup-db".' });
        case 'ECONNREFUSED':
        case 'ER_ACCESS_DENIED_ERROR':
        case 'ER_BAD_DB_ERROR':
            return res.status(500).json({ error: 'Database connection problem. Check your .env and that MySQL is running.' });
        default:
            return res.status(500).json({ error: 'Internal server error' });
    }
});

const port = process.env.PORT || 3060;
app.listen(port, async () => {
    console.log(`Customer web service running at http://localhost:${port}`);

    // check the database right away so problems show up in the terminal
    try {
        await pool.query('SELECT 1 FROM customer LIMIT 1');
        console.log('Connected to MySQL ✔');
    } catch (err) {
        console.error(`MySQL problem: ${err.message}`);
        console.error('Check DB_PASSWORD in .env, that MySQL is running, and that you ran "npm run setup-db".');
    }
});
