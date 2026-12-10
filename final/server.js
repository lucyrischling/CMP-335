// CMP 335 Capstone — College Registration System
// Entry point: run with `npm start` from the terminal
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const pool = require('./config/db');

const studentRoutes = require('./routes/students');
const facultyRoutes = require('./routes/faculty');
const courseRoutes = require('./routes/courses');
const enrollmentRoutes = require('./routes/enrollments');

const app = express();
const PORT = process.env.PORT || 3000;

// Parse JSON bodies and serve the front-end from /public
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// REST API endpoints
app.use('/api/students', studentRoutes);
app.use('/api/faculty', facultyRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);

// Unknown API route
app.use('/api', (req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
});

// Central error handler — turns MySQL errors into friendly responses
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }
  console.error(err);
  switch (err.code) {
    case 'ER_DUP_ENTRY':
      return res.status(409).json({ error: 'Duplicate record' });
    case 'ER_NO_REFERENCED_ROW_2':
      return res.status(400).json({ error: 'Referenced record does not exist' });
    case 'ER_ROW_IS_REFERENCED_2':
      return res.status(409).json({ error: 'Record is in use by another table and cannot be deleted' });
    case 'ECONNREFUSED':
    case 'ER_ACCESS_DENIED_ERROR':
    case 'ER_BAD_DB_ERROR':
      return res.status(500).json({ error: 'Database connection problem — check your .env settings' });
    default:
      return res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, async () => {
  console.log(`College Registration System running at http://localhost:${PORT}`);
  // Quick check so database problems show up right away in the terminal
  try {
    await pool.query('SELECT 1 FROM student LIMIT 1');
    console.log('Connected to MySQL ✔');
  } catch (err) {
    console.error(`MySQL problem: ${err.message}`);
    console.error('Check DB_PASSWORD in .env, that MySQL is running, and that you ran "npm run setup-db".');
  }
});
