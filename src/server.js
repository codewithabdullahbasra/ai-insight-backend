/**
 * src/server.js
 * HTTP server entry point.
 */

require("dotenv").config();

const connectDB = require("../config/database");
const app  = require("./app");

connectDB();

const PORT = parseInt(process.env.PORT ?? "3000", 10);
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

process.on("SIGTERM", () => {
  console.log("SIGTERM received. Shutting down...");
  server.close(() => process.exit(0));
});

process.on("SIGINT", () => {
  console.log("SIGINT received. Shutting down...");
  server.close(() => process.exit(0));
});