/**
 * src/routes/auth.js
 */

const { Router } = require("express");
const { body } = require("express-validator");
const { signup, login, me } = require("../controllers/authController");
const { authenticate } = require("../middleware/auth");
const { validate } = require("../middleware/errorHandler");

const router = Router();

// POST /api/auth/signup
router.post(
  "/signup",
  [
    body("name").trim().notEmpty().withMessage("name is required"),
    body("email").isEmail().withMessage("valid email required"),
    body("password").isLength({ min: 6 }).withMessage("password must be at least 6 chars"),
    body("role").optional().isIn(["admin", "investor"]),
  ],
  validate,
  signup
);

// POST /api/auth/login
router.post(
  "/login",
  [
    body("email").isEmail().withMessage("valid email required"),
    body("password").notEmpty().withMessage("password required"),
  ],
  validate,
  login
);

// GET /api/auth/me
router.get("/me", authenticate, me);

module.exports = router;
