const Product = require("../models/Product");
const { generateProductIdea } = require("../lib/aiService");

// ─── CONSTANTS ──────────────────────────────────────────────────────────────

const VALID_CATEGORIES = [
  "Agriculture", "Technology", "Food & Beverage", "Retail",
  "Healthcare", "Education", "Renewable Energy",
];

const VALID_CITIES = [
  "Karachi", "Lahore", "Islamabad", "Faisalabad",
  "Rawalpindi", "Peshawar", "Quetta", "Multan",
];

// ─── GET /api/products ──────────────────────────────────────────────────────
async function list(req, res, next) {
  try {
    const { category, city, areaType, published } = req.query;

    const isAdmin = req.user?.role === "admin";

    let filter = {};

    // Non-admin → only published
    if (!isAdmin) {
      filter.published = true;
    } else if (published !== undefined) {
      filter.published = published === "true";
    }

    if (category) filter.category = category;
    if (city) filter.city = city;
    if (areaType) filter.area_type = areaType;

    const products = await Product.find(filter)
      .sort({ created_at: -1 });

    res.json({ products });
  } catch (err) {
    next(err);
  }
}

// ─── GET /api/products/:id ─────────────────────────────────────────────────
async function getOne(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    const isAdmin = req.user?.role === "admin";

    if (!product.published && !isAdmin) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json({ product });
  } catch (err) {
    next(err);
  }
}

// ─── POST /api/products ────────────────────────────────────────────────────
async function create(req, res, next) {
  try {
    const {
      name,
      description,
      category,
      targetMarket,
      priceRange,
      city,
      areaType,
      urbanScore,
      ruralScore,
    } = req.body;

    const product = await Product.create({
      name,
      description,
      category,
      target_market: targetMarket,
      price_range: priceRange,
      city,
      area_type: areaType,
      urban_score: urbanScore ?? 50,
      rural_score: ruralScore ?? 50,
      created_by: req.user._id,
      published: true,
    });

    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
}

// ─── PUT /api/products/:id ────────────────────────────────────────────────
async function update(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    const allowed = [
      "name", "description", "category", "targetMarket",
      "priceRange", "city", "areaType",
      "urbanScore", "ruralScore", "published",
    ];

    const map = {
      targetMarket: "target_market",
      priceRange: "price_range",
      areaType: "area_type",
      urbanScore: "urban_score",
      ruralScore: "rural_score",
    };

    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        const field = map[key] || key;
        product[field] = req.body[key];
      }
    }

    await product.save();

    res.json({ product });
  } catch (err) {
    next(err);
  }
}

// ─── DELETE /api/products/:id ──────────────────────────────────────────────
async function remove(req, res, next) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json({ message: "Product deleted" });
  } catch (err) {
    next(err);
  }
}

// ─── POST /api/products/generate ───────────────────────────────────────────
async function generateProduct(req, res, next) {
  try {
    const { category, city, areaType } = req.body;

    if (!VALID_CATEGORIES.includes(category)) {
      return res.status(422).json({ error: "Invalid category" });
    }

    if (!VALID_CITIES.includes(city)) {
      return res.status(422).json({ error: "Invalid city" });
    }

    if (!["urban", "rural"].includes(areaType)) {
      return res.status(422).json({ error: "Invalid areaType" });
    }

    const idea = await generateProductIdea(category, city, areaType);

    res.json({ draft: idea });
  } catch (err) {
    next(err);
  }
}

// ─── POST /api/products/:id/toggle-publish ─────────────────────────────────
async function togglePublish(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    product.published = !product.published;
    await product.save();

    res.json({ product });
  } catch (err) {
    next(err);
  }
}

// ─── GET /api/products/meta ────────────────────────────────────────────────
function meta(_req, res) {
  res.json({
    categories: VALID_CATEGORIES,
    cities: VALID_CITIES,
  });
}

module.exports = {
  list,
  getOne,
  create,
  update,
  remove,
  generateProduct,
  togglePublish,
  meta,
};