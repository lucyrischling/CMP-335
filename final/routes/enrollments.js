// Student/Course Enrollment Service (4.0) — full CRUD on the student_course table
const express = require('express');
const pool = require('../config/db');
const {
  asyncHandler, validateIdExists, isValidId, recordExists,
} = require('../middleware/helpers');

const router = express.Router();
const checkEnrollment = validateIdExists('student_course', 'enrollment_id', 'Enrollment');

// Base query that joins student + course + faculty so results are readable
const SELECT_ENROLLMENTS = `
  SELECT sc.enrollment_id,
         s.student_id, s.first_name AS student_first_name, s.last_name AS student_last_name,
         c.course_id, c.course_number, c.course_name,
         f.faculty_id, f.first_name AS faculty_first_name, f.last_name AS faculty_last_name
  FROM student_course sc
  JOIN student s ON sc.student_id = s.student_id
  JOIN course  c ON sc.course_id  = c.course_id
  JOIN faculty f ON c.faculty_id  = f.faculty_id`;

// Checks referential integrity, duplicates, and enrollment limit
async function validateEnrollment(body, excludeEnrollmentId = null) {
  const { student_id, course_id } = body;

  if (!isValidId(student_id)) return { status: 400, error: 'A valid student id is required' };
  if (!isValidId(course_id)) return { status: 400, error: 'A valid course id is required' };

  if (!(await recordExists('student', 'student_id', student_id))) {
    return { status: 400, error: `Student with id ${student_id} does not exist` };
  }
  if (!(await recordExists('course', 'course_id', course_id))) {
    return { status: 400, error: `Course with id ${course_id} does not exist` };
  }

  // No duplicate student + course combination
  const [dupes] = await pool.query(
    `SELECT enrollment_id FROM student_course
     WHERE student_id = ? AND course_id = ? AND enrollment_id <> ?`,
    [student_id, course_id, excludeEnrollmentId || 0]
  );
  if (dupes.length > 0) {
    return { status: 409, error: `Student ${student_id} is already enrolled in course ${course_id}` };
  }

  // Respect the course's enrollment limit (if one is set)
  const [[info]] = await pool.query(
    `SELECT c.enrollment_limit,
            (SELECT COUNT(*) FROM student_course
             WHERE course_id = c.course_id AND enrollment_id <> ?) AS enrolled
     FROM course c WHERE c.course_id = ?`,
    [excludeEnrollmentId || 0, course_id]
  );
  if (info.enrollment_limit !== null && info.enrolled >= info.enrollment_limit) {
    return { status: 409, error: `Course ${course_id} is full (limit ${info.enrollment_limit})` };
  }

  return { data: { student_id: Number(student_id), course_id: Number(course_id) } };
}

// READ ALL — GET /api/enrollments
router.get('/', asyncHandler(async (req, res) => {
  const [rows] = await pool.query(`${SELECT_ENROLLMENTS} ORDER BY sc.enrollment_id`);
  res.json(rows);
}));

// READ BY STUDENT — GET /api/enrollments/student/:id   (student course schedule)
router.get(
  '/student/:id',
  validateIdExists('student', 'student_id', 'Student'),
  asyncHandler(async (req, res) => {
    const [rows] = await pool.query(
      `${SELECT_ENROLLMENTS} WHERE s.student_id = ? ORDER BY c.course_number`,
      [req.params.id]
    );
    res.json(rows);
  })
);

// READ BY COURSE — GET /api/enrollments/course/:id   (course roster for faculty)
router.get(
  '/course/:id',
  validateIdExists('course', 'course_id', 'Course'),
  asyncHandler(async (req, res) => {
    const [rows] = await pool.query(
      `${SELECT_ENROLLMENTS} WHERE c.course_id = ? ORDER BY s.last_name, s.first_name`,
      [req.params.id]
    );
    res.json(rows);
  })
);

// READ ONE — GET /api/enrollments/:id
router.get('/:id', checkEnrollment, asyncHandler(async (req, res) => {
  const [rows] = await pool.query(`${SELECT_ENROLLMENTS} WHERE sc.enrollment_id = ?`, [req.params.id]);
  res.json(rows[0]);
}));

// CREATE — POST /api/enrollments
router.post('/', asyncHandler(async (req, res) => {
  const { status, error, data } = await validateEnrollment(req.body);
  if (error) return res.status(status).json({ error });

  const [result] = await pool.query(
    'INSERT INTO student_course (student_id, course_id) VALUES (?, ?)',
    [data.student_id, data.course_id]
  );
  res.status(201).json({ enrollment_id: result.insertId, ...data });
}));

// UPDATE — PUT /api/enrollments/:id
router.put('/:id', checkEnrollment, asyncHandler(async (req, res) => {
  const { status, error, data } = await validateEnrollment(req.body, Number(req.params.id));
  if (error) return res.status(status).json({ error });

  await pool.query(
    'UPDATE student_course SET student_id = ?, course_id = ? WHERE enrollment_id = ?',
    [data.student_id, data.course_id, req.params.id]
  );
  res.json({ enrollment_id: Number(req.params.id), ...data });
}));

// DELETE — DELETE /api/enrollments/:id
router.delete('/:id', checkEnrollment, asyncHandler(async (req, res) => {
  await pool.query('DELETE FROM student_course WHERE enrollment_id = ?', [req.params.id]);
  res.json({ message: `Enrollment ${req.params.id} deleted` });
}));

module.exports = router;
