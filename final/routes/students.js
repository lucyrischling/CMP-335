// Student Service — full CRUD on the student table
const express = require('express');
const pool = require('../config/db');
const { asyncHandler, validateIdExists, clean, isValidEmail } = require('../middleware/helpers');

const router = express.Router();
const checkStudent = validateIdExists('student', 'student_id', 'Student');

// Validates the request body; returns an error message or null
function validateStudent(body) {
  const last_name = clean(body.last_name);
  const first_name = clean(body.first_name);
  const email = clean(body.email);
  if (!last_name) return { error: 'Last name is required' };
  if (!first_name) return { error: 'First name is required' };
  if (!isValidEmail(email)) return { error: 'Email format is invalid' };
  return { data: { last_name, first_name, email } };
}

// READ ALL  — GET /api/students
router.get('/', asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM student ORDER BY student_id');
  res.json(rows);
}));

// READ ONE  — GET /api/students/:id
router.get('/:id', checkStudent, asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM student WHERE student_id = ?', [req.params.id]);
  res.json(rows[0]);
}));

// CREATE    — POST /api/students
router.post('/', asyncHandler(async (req, res) => {
  const { error, data } = validateStudent(req.body);
  if (error) return res.status(400).json({ error });

  const [result] = await pool.query(
    'INSERT INTO student (last_name, first_name, email) VALUES (?, ?, ?)',
    [data.last_name, data.first_name, data.email]
  );
  res.status(201).json({ student_id: result.insertId, ...data });
}));

// UPDATE    — PUT /api/students/:id
router.put('/:id', checkStudent, asyncHandler(async (req, res) => {
  const { error, data } = validateStudent(req.body);
  if (error) return res.status(400).json({ error });

  await pool.query(
    'UPDATE student SET last_name = ?, first_name = ?, email = ? WHERE student_id = ?',
    [data.last_name, data.first_name, data.email, req.params.id]
  );
  res.json({ student_id: Number(req.params.id), ...data });
}));

// DELETE    — DELETE /api/students/:id
router.delete('/:id', checkStudent, asyncHandler(async (req, res) => {
  await pool.query('DELETE FROM student WHERE student_id = ?', [req.params.id]);
  res.json({ message: `Student ${req.params.id} deleted` });
}));

module.exports = router;
