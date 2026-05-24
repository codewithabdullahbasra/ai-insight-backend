const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ─── Helpers ────────────────────────────────────────────────────────────────

function makeToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  });
}

function safeUser(user) {
  const obj = user.toObject();
  delete obj.password;
  return obj;
}

// ─── POST /api/auth/signup ─────────────────────────────────────────────────
async function signup(req, res, next) {
  try {
    const { name, email, password, role = "investor" } = req.body;

    if (!["admin", "investor"].includes(role)) {
      return res.status(422).json({ error: "role must be admin or investor" });
    }

    // Check existing user
    const existing = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (existing) {
      return res.status(409).json({ error: "Email already registered" });
    }

    // Hash password
    const hash = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hash,
      role,
    });

    res.status(201).json({
      token: makeToken(user._id),
      user: safeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

// ─── POST /api/auth/login ──────────────────────────────────────────────────
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const valid = await bcrypt.compare(password, user.password);

    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    res.json({
      token: makeToken(user._id),
      user: safeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

// ─── GET /api/auth/me ──────────────────────────────────────────────────────
function me(req, res) {
  res.json({ user: req.user });
}

module.exports = { signup, login, me };