// Course Service (3.5) — full CRUD on the course table
const express = require('express');
const pool = require('../config/db');
const {
  asyncHandler, validateIdExists, isValidId, recordExists, clean,
} = require('../middleware/helpers');

const router = express.Router();
const checkCourse = validateIdExists('course', 'course_id', 'Course');

// Validates body; also confirms faculty_id exists in the faculty table
async function validateCourse(body) {
  const course_number = clean(body.course_number);
  const course_name = clean(body.course_name);
  const faculty_id = clean(body.faculty_id);
  const enrollment_limit = clean(body.enrollment_limit);

  if (!course_number) return { error: 'Course number is required (e.g. CMP335)' };
  if (!faculty_id || !isValidId(faculty_id)) return { error: 'A valid faculty id is required' };
  if (!(await recordExists('faculty', 'faculty_id', faculty_id))) {
    return { error: `Faculty with id ${faculty_id} does not exist` };
  }
  if (enrollment_limit !== null && !isValidId(enrollment_limit)) {
    return { error: 'Enrollment limit must be a positive whole number' };
  }

  return {
    data: {
      course_number: course_number.toUpperCase(),
      course_name,
      faculty_id: Number(faculty_id),
      enrollment_limit: enrollment_limit === null ? null : Number(enrollment_limit),
    },
  };
}

// READ ALL  — GET /api/courses   (includes faculty name for convenience)
router.get('/', asyncHandler(async (req, res) => {
  const [rows] = await pool.query(`
    SELECT c.*, f.first_name AS faculty_first_name, f.last_name AS faculty_last_name
    FROM course c JOIN faculty f ON c.faculty_id = f.faculty_id
    ORDER BY c.course_id`);
  res.json(rows);
}));

// READ BY FACULTY — GET /api/courses/faculty/:id   (faculty schedule)
router.get(
  '/faculty/:id',
  validateIdExists('faculty', 'faculty_id', 'Faculty'),
  asyncHandler(async (req, res) => {
    const [rows] = await pool.query(`
      SELECT f.faculty_id, f.first_name AS faculty_first_name, f.last_name AS faculty_last_name,
             c.course_id, c.course_number, c.course_name, c.enrollment_limit
      FROM course c JOIN faculty f ON c.faculty_id = f.faculty_id
      WHERE c.faculty_id = ?
      ORDER BY c.course_number`, [req.params.id]);
    res.json(rows);
  })
);

// READ ONE  — GET /api/courses/:id
router.get('/:id', checkCourse, asyncHandler(async (req, res) => {
  const [rows] = await pool.query(`
    SELECT c.*, f.first_name AS faculty_first_name, f.last_name AS faculty_last_name
    FROM course c JOIN faculty f ON c.faculty_id = f.faculty_id
    WHERE c.course_id = ?`, [req.params.id]);
  res.json(rows[0]);
}));

// CREATE    — POST /api/courses
router.post('/', asyncHandler(async (req, res) => {
  const { error, data } = await validateCourse(req.body);
  if (error) return res.status(400).json({ error });

  const [result] = await pool.query(
    'INSERT INTO course (course_number, course_name, faculty_id, enrollment_limit) VALUES (?, ?, ?, ?)',
    [data.course_number, data.course_name, data.faculty_id, data.enrollment_limit]
  );
  res.status(201).json({ course_id: result.insertId, ...data });
}));

// UPDATE    — PUT /api/courses/:id
router.put('/:id', checkCourse, asyncHandler(async (req, res) => {
  const { error, data } = await validateCourse(req.body);
  if (error) return res.status(400).json({ error });

  await pool.query(
    `UPDATE course SET course_number = ?, course_name = ?, faculty_id = ?, enrollment_limit = ?
     WHERE course_id = ?`,
    [data.course_number, data.course_name, data.faculty_id, data.enrollment_limit, req.params.id]
  );
  res.json({ course_id: Number(req.params.id), ...data });
}));

// DELETE    — DELETE /api/courses/:id   (enrollments for the course are removed by ON DELETE CASCADE)
router.delete('/:id', checkCourse, asyncHandler(async (req, res) => {
  await pool.query('DELETE FROM course WHERE course_id = ?', [req.params.id]);
  res.json({ message: `Course ${req.params.id} deleted` });
}));

module.exports = router;
