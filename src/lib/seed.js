/**
 * src/lib/seed.js
 * Run once with: node src/lib/seed.js
 * Populates the database with the same demo data the frontend mock used.
 */

require("dotenv").config({ path: require("path").join(__dirname, "../../.env") });

const db = require("../../config/database");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");

const HASH = bcrypt.hashSync("demo1234", 10); // shared demo password

// ─── Users ────────────────────────────────────────────────────────────────────
const users = [
  { id: "u-admin", name: "Admin Demo", email: "admin@demo.com", role: "admin" },
  { id: "u-inv-1", name: "Priya Sharma", email: "priya@demo.com", role: "investor" },
  { id: "u-inv-2", name: "Rahul Verma", email: "rahul@demo.com", role: "investor" },
];

// ─── Products ─────────────────────────────────────────────────────────────────
const products = [
  {
    id: "p-1",
    name: "SmartDrip Irrigation Kit",
    description:
      "IoT-based drip irrigation system with soil moisture sensors and a mobile app for small and mid-size farms.",
    category: "Agriculture",
    target_market: "Small farmers, agri-cooperatives",
    price_range: "₹8,000 – ₹15,000",
    city: "Faisalabad",
    area_type: "rural",
    urban_score: 52,
    rural_score: 88,
    created_by: "u-admin",
    published: 1,
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: "p-2",
    name: "QuickMeds Delivery",
    description:
      "30-minute medicine delivery platform with prescription scanning and tie-ups with neighborhood pharmacies.",
    category: "Healthcare",
    target_market: "Urban households, elderly care",
    price_range: "Subscription ₹199/mo",
    city: "Lahore",
    area_type: "urban",
    urban_score: 91,
    rural_score: 34,
    created_by: "u-admin",
    published: 1,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: "p-3",
    name: "Solar Microgrid-in-a-Box",
    description:
      "Pre-configured 5kW solar microgrid for villages with prepaid metering and remote monitoring.",
    category: "Renewable Energy",
    target_market: "Off-grid villages, panchayats",
    price_range: "₹4,50,000 / unit",
    city: "Quetta",
    area_type: "rural",
    urban_score: 41,
    rural_score: 82,
    created_by: "u-admin",
    published: 1,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: "p-4",
    name: "TiffinHub — Cloud Kitchens",
    description:
      "Hyperlocal home-style meal subscription via cloud kitchens, targeting working professionals.",
    category: "Food & Beverage",
    target_market: "IT workers, students",
    price_range: "₹2,499 – ₹4,999/mo",
    city: "Karachi",
    area_type: "urban",
    urban_score: 78,
    rural_score: 22,
    created_by: "u-admin",
    published: 1,
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
];

// ─── Reviews ──────────────────────────────────────────────────────────────────
const reviews = [
  {
    id: "r-1",
    product_id: "p-1",
    investor_id: "u-inv-1",
    investor_name: "Priya Sharma",
    rating: 5,
    interest_level: "High",
    city: "Faisalabad",
    area_type: "rural",
    comment: "Strong unit economics for rural markets. Real demand from cooperatives.",
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: "r-2",
    product_id: "p-2",
    investor_id: "u-inv-2",
    investor_name: "Rahul Verma",
    rating: 4,
    interest_level: "High",
    city: "Lahore",
    area_type: "urban",
    comment: "Crowded space but the prescription scanning is a real differentiator.",
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
];

// ─── Insert ───────────────────────────────────────────────────────────────────

const insertUser = db.prepare(`
  INSERT OR IGNORE INTO users (id, name, email, password, role, created_at)
  VALUES (@id, @name, @email, @password, @role, @created_at)
`);

const insertProduct = db.prepare(`
  INSERT OR IGNORE INTO products
    (id, name, description, category, target_market, price_range, city, area_type,
     urban_score, rural_score, created_by, published, created_at)
  VALUES
    (@id, @name, @description, @category, @target_market, @price_range, @city, @area_type,
     @urban_score, @rural_score, @created_by, @published, @created_at)
`);

const insertReview = db.prepare(`
  INSERT OR IGNORE INTO reviews
    (id, product_id, investor_id, investor_name, rating, interest_level, city, area_type, comment, created_at)
  VALUES
    (@id, @product_id, @investor_id, @investor_name, @rating, @interest_level, @city, @area_type, @comment, @created_at)
`);

const seedAll = db.transaction(() => {
  for (const u of users) insertUser({ ...u, password: HASH, created_at: new Date().toISOString() });
  for (const p of products) insertProduct(p);
  for (const r of reviews) insertReview(r);
});

seedAll();
console.log("✅  Database seeded successfully.");
console.log("   Demo accounts (password: demo1234):");
console.log("     admin@demo.com   (admin)");
console.log("     priya@demo.com   (investor)");
console.log("     rahul@demo.com   (investor)");