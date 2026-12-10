// Faculty Service — full CRUD on the faculty table
const express = require('express');
const pool = require('../config/db');
const { asyncHandler, validateIdExists, clean, isValidEmail } = require('../middleware/helpers');

const router = express.Router();
const checkFaculty = validateIdExists('faculty', 'faculty_id', 'Faculty');

function validateFaculty(body) {
  const last_name = clean(body.last_name);
  const first_name = clean(body.first_name);
  const email = clean(body.email);
  if (!last_name) return { error: 'Last name is required' };
  if (!first_name) return { error: 'First name is required' };
  if (!isValidEmail(email)) return { error: 'Email format is invalid' };
  return { data: { last_name, first_name, email } };
}

// READ ALL  — GET /api/faculty
router.get('/', asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM faculty ORDER BY faculty_id');
  res.json(rows);
}));

// READ ONE  — GET /api/faculty/:id
router.get('/:id', checkFaculty, asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM faculty WHERE faculty_id = ?', [req.params.id]);
  res.json(rows[0]);
}));

// CREATE    — POST /api/faculty
router.post('/', asyncHandler(async (req, res) => {
  const { error, data } = validateFaculty(req.body);
  if (error) return res.status(400).json({ error });

  const [result] = await pool.query(
    'INSERT INTO faculty (last_name, first_name, email) VALUES (?, ?, ?)',
    [data.last_name, data.first_name, data.email]
  );
  res.status(201).json({ faculty_id: result.insertId, ...data });
}));

// UPDATE    — PUT /api/faculty/:id
router.put('/:id', checkFaculty, asyncHandler(async (req, res) => {
  const { error, data } = validateFaculty(req.body);
  if (error) return res.status(400).json({ error });

  await pool.query(
    'UPDATE faculty SET last_name = ?, first_name = ?, email = ? WHERE faculty_id = ?',
    [data.last_name, data.first_name, data.email, req.params.id]
  );
  res.json({ faculty_id: Number(req.params.id), ...data });
}));

// DELETE    — DELETE /api/faculty/:id
// Faculty Deletion Guard (3.5): blocked if the faculty member teaches any course
router.delete('/:id', checkFaculty, asyncHandler(async (req, res) => {
  const [courses] = await pool.query(
    'SELECT course_id, course_number FROM course WHERE faculty_id = ?',
    [req.params.id]
  );
  if (courses.length > 0) {
    return res.status(409).json({
      error: `Cannot delete faculty ${req.params.id}: assigned to ${courses.length} course(s)`,
      courses,
    });
  }

  await pool.query('DELETE FROM faculty WHERE faculty_id = ?', [req.params.id]);
  res.json({ message: `Faculty ${req.params.id} deleted` });
}));

module.exports = router;
