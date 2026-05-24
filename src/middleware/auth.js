/**
 * src/middleware/auth.js
 * JWT authentication and role-based authorization middleware (MongoDB version)
 */

const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * authenticate — verifies Bearer JWT, attaches req.user
 */
async function authenticate(req, res, next) {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
 console.log("AUTH HEADER:", header); // 🔥 DEBUG LINE
 console.log("AUTH TOKEN:", token); // 🔥 DEBUG LINE
  if (!token) {
    return res.status(401).json({ error: "No token provided" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(payload.sub).select("name email role");

    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

/**
 * requireRole(...roles) — must come after authenticate
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden: insufficient role" });
    }
    next();
  };
}

/**
 * optionalAuth — attaches req.user if a valid token is present,
 * but does NOT reject requests with no/invalid token.
 */
async function optionalAuth(req, res, next) {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) return next();

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub).select("name email role");
    if (user) req.user = user;
  } catch (_) {
    // ignore invalid token
  }

  next();
}

module.exports = { authenticate, requireRole, optionalAuth };