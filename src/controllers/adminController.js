const bcrypt = require("bcryptjs");

const User = require("../models/User");
const Product = require("../models/Product");
const Review = require("../models/Review");
const CompareList = require("../models/CompareList");

// ─── SEED DATA ───────────────────────────────────────────────────────────────

const SEED_USERS = [
  { _id: "u-admin", name: "Admin Demo", email: "admin@demo.com", role: "admin" },
  { _id: "u-inv-1", name: "Priya Sharma", email: "priya@demo.com", role: "investor" },
  { _id: "u-inv-2", name: "Rahul Verma", email: "rahul@demo.com", role: "investor" },
];

const SEED_PRODUCTS = [
  {
    _id: "p-1",
    name: "SmartDrip Irrigation Kit",
    description: "IoT-based drip irrigation system...",
    category: "Agriculture",
    target_market: "Small farmers",
    price_range: "₹8,000 – ₹15,000",
    city: "Faisalabad",
    area_type: "rural",
    urban_score: 52,
    rural_score: 88,
    created_by: "u-admin",
    published: true,
  },
];

const SEED_REVIEWS = [
  {
    _id: "r-1",
    product_id: "p-1",
    investor_id: "u-inv-1",
    investor_name: "Priya Sharma",
    rating: 5,
    interest_level: "High",
    city: "Faisalabad",
    area_type: "rural",
    comment: "Strong unit economics",
  },
];

// ─── GET /api/admin/users ────────────────────────────────────────────────────
async function listUsers(req, res, next) {
  try {
    const users = await User.find()
      .select("name email role created_at")
      .sort({ created_at: -1 });

    res.json({ users });
  } catch (err) {
    next(err);
  }
}

// ─── PATCH /api/admin/users/:id/role ─────────────────────────────────────────
async function updateRole(req, res, next) {
  try {
    const { role } = req.body;

    if (!["admin", "investor"].includes(role)) {
      return res.status(422).json({ error: "Invalid role" });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    user.role = role;
    await user.save();

    res.json({ message: "Role updated" });
  } catch (err) {
    next(err);
  }
}

// ─── DELETE /api/admin/users/:id ─────────────────────────────────────────────
async function deleteUser(req, res, next) {
  try {
    if (req.params.id === req.user.id) {
      return res.status(422).json({ error: "Cannot delete yourself" });
    }

    await User.findByIdAndDelete(req.params.id);

    res.json({ message: "User deleted" });
  } catch (err) {
    next(err);
  }
}

// ─── POST /api/admin/reset-demo ──────────────────────────────────────────────
async function resetDemo(req, res, next) {
  try {
    const hash = await bcrypt.hash("demo1234", 10);

    // Clear collections
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Review.deleteMany({}),
      CompareList.deleteMany({}),
    ]);

    // Insert Users
    const users = SEED_USERS.map(u => ({
      ...u,
      password: hash,
    }));

    await User.insertMany(users);

    // Insert Products
    await Product.insertMany(SEED_PRODUCTS);

    // Insert Reviews
    await Review.insertMany(SEED_REVIEWS);

    res.json({ message: "Demo data reset successfully" });
  } catch (err) {
    next(err);
  }
}

// ─── GET /api/admin/stats ────────────────────────────────────────────────────
async function stats(req, res, next) {
  try {
    const [
      totalUsers,
      totalProducts,
      totalReviews,
      published,
      unpublished,
    ] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Review.countDocuments(),
      Product.countDocuments({ published: true }),
      Product.countDocuments({ published: false }),
    ]);

    res.json({
      totalUsers,
      totalProducts,
      totalReviews,
      published,
      unpublished,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listUsers,
  updateRole,
  deleteUser,
  resetDemo,
  stats,
};