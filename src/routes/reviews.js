/**
 * src/routes/reviews.js
 */

const { Router } = require("express");
const { body } = require("express-validator");
const ctrl = require("../controllers/reviewsController");
const { authenticate } = require("../middleware/auth");
const { validate } = require("../middleware/errorHandler");

const router = Router();

// GET /api/reviews/mine — investor's own reviews
router.get("/mine", authenticate, ctrl.mine);

// PUT /api/reviews/:id — investor updates own review
router.put(
  "/:id",
  authenticate,
  [
    body("rating").optional().isInt({ min: 1, max: 5 }),
    body("interestLevel").optional().isIn(["Low", "Medium", "High"]),
    body("city").optional().notEmpty(),
    body("areaType").optional().isIn(["urban", "rural"]),
    body("comment").optional().isString(),
  ],
  validate,
  ctrl.update
);

// DELETE /api/reviews/:id — investor deletes own, admin deletes any
router.delete("/:id", authenticate, ctrl.remove);

module.exports = router;
