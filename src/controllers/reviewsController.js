const Review = require("../models/Review");
const Product = require("../models/Product");
const { rankProduct } = require("../lib/aiService");

// ─── GET /api/products/:productId/reviews ───────────────────────────────────
async function listForProduct(req, res, next) {
  try {
    const reviews = await Review.find({
      product_id: req.params.productId,
    }).sort({ created_at: -1 });

    res.json({ reviews });
  } catch (err) {
    next(err);
  }
}

// ─── GET /api/reviews/mine ──────────────────────────────────────────────────
async function mine(req, res, next) {
  try {
    const reviews = await Review.find({
      investor_id: req.user._id,
    })
      .populate("product_id", "name")
      .sort({ created_at: -1 });

    const result = reviews.map(r => ({
      ...r.toObject(),
      productName: r.product_id?.name,
    }));

    res.json({ reviews: result });
  } catch (err) {
    next(err);
  }
}

// ─── POST /api/products/:productId/reviews ─────────────────────────────────
async function create(req, res, next) {
  try {
    const { productId } = req.params;
    const { rating, interestLevel, city, areaType, comment = "" } = req.body;

    // Product must exist and be published
    const product = await Product.findOne({
      _id: productId,
      published: true,
    });

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    // One review per user per product
    const existing = await Review.findOne({
      product_id: productId,
      investor_id: req.user._id,
    });

    if (existing) {
      return res.status(409).json({
        error: "You have already reviewed this product",
      });
    }

    const review = await Review.create({
      product_id: productId,
      investor_id: req.user._id,
      investor_name: req.user.name,
      rating,
      interest_level: interestLevel,
      city,
      area_type: areaType,
      comment,
    });

    // Re-rank async
    reRankProduct(product._id).catch(() => {});

    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
}

// ─── PUT /api/reviews/:id ──────────────────────────────────────────────────
async function update(req, res, next) {
  try {
    const review = await Review.findOne({
      _id: req.params.id,
      investor_id: req.user._id,
    });

    if (!review) {
      return res.status(404).json({ error: "Review not found" });
    }

    const { rating, interestLevel, city, areaType, comment } = req.body;

    if (rating !== undefined) review.rating = rating;
    if (interestLevel !== undefined) review.interest_level = interestLevel;
    if (city !== undefined) review.city = city;
    if (areaType !== undefined) review.area_type = areaType;
    if (comment !== undefined) review.comment = comment;

    await review.save();

    reRankProduct(review.product_id).catch(() => {});

    res.json({ review });
  } catch (err) {
    next(err);
  }
}

// ─── DELETE /api/reviews/:id ───────────────────────────────────────────────
async function remove(req, res, next) {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ error: "Review not found" });
    }

    // Permission check
    if (
      req.user.role !== "admin" &&
      review.investor_id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const productId = review.product_id;

    await review.deleteOne();

    reRankProduct(productId).catch(() => {});

    res.json({ message: "Review deleted" });
  } catch (err) {
    next(err);
  }
}

// ─── INTERNAL: Re-rank product ─────────────────────────────────────────────
async function reRankProduct(productId) {
  const product = await Product.findById(productId);
  if (!product) return;

  const reviews = await Review.find({ product_id: productId });

  const { urbanScore, ruralScore } = await rankProduct(product, reviews);

  product.urban_score = urbanScore;
  product.rural_score = ruralScore;

  await product.save();
}

module.exports = {
  listForProduct,
  mine,
  create,
  update,
  remove,
};