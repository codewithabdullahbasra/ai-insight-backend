/**
 * src/app.js
 * Express application factory (separate from the HTTP server so it's testable).
 */

require("dotenv").config();

const express = require("express");
const cors    = require("cors");

const authRoutes    = require("./routes/auth");
const productRoutes = require("./routes/products");
const reviewRoutes  = require("./routes/reviews");
const compareRoutes = require("./routes/compare");
const adminRoutes   = require("./routes/admin");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

// ─── CORS ─────────────────────────────────────────────────────────────────────
const allowedOrigins = (process.env.CORS_ORIGINS ?? "http://localhost:8080")
  .split(",")
  .map((s) => s.trim());

app.use(
  cors({
    origin: (origin, cb) => {
      // Allow requests with no origin (curl, Postman, server-to-server)
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      cb(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
  })
);

// ─── Body parsing ─────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/health", (_req, res) => res.json({ status: "ok", ts: new Date().toISOString() }));

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use("/api/auth",     authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/reviews",  reviewRoutes);
app.use("/api/compare",  compareRoutes);
app.use("/api/admin",    adminRoutes);

// ─── 404 + Error handler ──────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

module.exports = app;
