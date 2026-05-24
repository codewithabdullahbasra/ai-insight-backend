const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
  product_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  investor_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  investor_name: { type: String, required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  interest_level: {
    type: String,
    enum: ["Low", "Medium", "High"],
    required: true,
  },
  city: { type: String, required: true },
  area_type: {
    type: String,
    enum: ["urban", "rural"],
    required: true,
  },
  comment: { type: String, default: "" },
}, { timestamps: { createdAt: "created_at" } });

// Prevent duplicate review per user per product
reviewSchema.index({ product_id: 1, investor_id: 1 }, { unique: true });

module.exports = mongoose.model("Review", reviewSchema);