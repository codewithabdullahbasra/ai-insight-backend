const CompareList = require("../models/CompareList");
const Product = require("../models/Product");

// ─── GET /api/compare ───────────────────────────────────────────────────────
async function list(req, res, next) {
  try {
    const items = await CompareList.find({ user_id: req.user._id })
      .populate("product_id")
      .sort({ added_at: 1 });

    const products = items
      .map(i => i.product_id)
      .filter(p => p && p.published);

    res.json({ products });
  } catch (err) {
    next(err);
  }
}

// ─── POST /api/compare/:productId ───────────────────────────────────────────
async function add(req, res, next) {
  try {
    const { productId } = req.params;

    const product = await Product.findOne({
      _id: productId,
      published: true,
    });

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    const current = await CompareList.find({
      user_id: req.user._id,
    });

    // Already exists
    if (current.find(i => i.product_id.toString() === productId)) {
      return res.status(409).json({ error: "Product already in compare list" });
    }

    // Limit 3
    if (current.length >= 3) {
      return res.status(422).json({ error: "You can compare up to 3 products" });
    }

    await CompareList.create({
      user_id: req.user._id,
      product_id: productId,
    });

    res.status(201).json({ message: "Added to compare list" });
  } catch (err) {
    next(err);
  }
}

// ─── DELETE /api/compare/:productId ─────────────────────────────────────────
async function remove(req, res, next) {
  try {
    await CompareList.findOneAndDelete({
      user_id: req.user._id,
      product_id: req.params.productId,
    });

    res.json({ message: "Removed from compare list" });
  } catch (err) {
    next(err);
  }
}

// ─── DELETE /api/compare ────────────────────────────────────────────────────
async function clear(req, res, next) {
  try {
    await CompareList.deleteMany({
      user_id: req.user._id,
    });

    res.json({ message: "Compare list cleared" });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, add, remove, clear };