/**
 * src/middleware/errorHandler.js
 * Global error handler — must be registered last in Express.
 */

const { validationResult } = require("express-validator");

/**
 * validate — run after express-validator chains
 * Returns 422 with field-level errors if validation fails.
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }
  next();
}

/**
 * notFound — 404 handler
 */
function notFound(req, res) {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
}

/**
 * errorHandler — catch-all for thrown errors
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
 if (process.env.NODE_ENV !== "production") {
  console.error("[ERROR]", err);
}
  const status = err.status ?? err.statusCode ?? 500;
  const message = status < 500 ? err.message : "Internal server error";
  res.status(status).json({ error: message });
}

module.exports = { validate, notFound, errorHandler };
