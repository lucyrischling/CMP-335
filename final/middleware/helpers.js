// Shared helpers used by every service
const pool = require('../config/db');

// Wraps async route handlers so errors go to the error middleware
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// Checks that an id is a positive whole number
function isValidId(id) {
  return /^\d+$/.test(String(id)) && Number(id) > 0;
}

// Returns true if a row with that id exists in the table
async function recordExists(table, idColumn, id) {
  const [rows] = await pool.query(
    `SELECT 1 FROM ?? WHERE ?? = ? LIMIT 1`,
    [table, idColumn, id]
  );
  return rows.length > 0;
}

/**
 * Middleware factory: validates :id in the URL and makes sure the record
 * exists BEFORE reading, updating or deleting it.
 */
function validateIdExists(table, idColumn, label) {
  return asyncHandler(async (req, res, next) => {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ error: `Invalid ${label} id: ${id}` });
    }
    if (!(await recordExists(table, idColumn, id))) {
      return res.status(404).json({ error: `${label} with id ${id} not found` });
    }
    next();
  });
}

// Trims a string; turns empty strings into null (for optional fields)
function clean(value) {
  if (value === undefined || value === null) return null;
  const v = String(value).trim();
  return v === '' ? null : v;
}

// Very light email format check (email itself is optional)
function isValidEmail(email) {
  return email === null || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

module.exports = { asyncHandler, isValidId, recordExists, validateIdExists, clean, isValidEmail };
