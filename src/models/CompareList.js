const mongoose = require("mongoose");

const compareSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  product_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  added_at: { type: Date, default: Date.now },
});

// Unique combination
compareSchema.index({ user_id: 1, product_id: 1 }, { unique: true });

module.exports = mongoose.model("CompareList", compareSchema);