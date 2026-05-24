const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  target_market: { type: String, required: true },
  price_range: { type: String, required: true },
  city: { type: String, required: true },
  area_type: {
    type: String,
    enum: ["urban", "rural"],
    required: true,
  },
  urban_score: { type: Number, default: 50 },
  rural_score: { type: Number, default: 50 },
  created_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  published: { type: Boolean, default: true },
}, { timestamps: { createdAt: "created_at" } });

module.exports = mongoose.model("Product", productSchema);