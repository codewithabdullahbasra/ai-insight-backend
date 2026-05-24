/**
 * src/routes/products.js
 */

const { Router } = require("express");
const { body } = require("express-validator");
const ctrl = require("../controllers/productsController");
const rev  = require("../controllers/reviewsController");
const { authenticate, requireRole, optionalAuth } = require("../middleware/auth");
const { validate } = require("../middleware/errorHandler");

const router = Router();

// ─── Meta (no auth) ───────────────────────────────────────────────────────────
router.get("/meta", ctrl.meta);

// ─── AI generate — admin only ─────────────────────────────────────────────────
router.post(
  "/generate",
  authenticate, requireRole("admin"),
  [
    body("category").notEmpty(),
    body("city").notEmpty(),
    body("areaType").isIn(["urban", "rural"]),
  ],
  validate,
  ctrl.generateProduct
);

// ─── List & create ────────────────────────────────────────────────────────────
router.get("/", optionalAuth, ctrl.list);

router.post(
  "/",
  authenticate, requireRole("admin"),
  [
    body("name").trim().notEmpty(),
    body("description").trim().notEmpty(),
    body("category").notEmpty(),
    body("targetMarket").trim().notEmpty(),
    body("priceRange").trim().notEmpty(),
    body("city").notEmpty(),
    body("areaType").isIn(["urban", "rural"]),
    body("urbanScore").optional().isInt({ min: 0, max: 100 }),
    body("ruralScore").optional().isInt({ min: 0, max: 100 }),
  ],
  validate,
  ctrl.create
);

// ─── Single product ───────────────────────────────────────────────────────────
router.get("/:id", optionalAuth, ctrl.getOne);

router.put(
  "/:id",
  authenticate, requireRole("admin"),
  ctrl.update
);

router.delete(
  "/:id",
  authenticate, requireRole("admin"),
  ctrl.remove
);

router.post(
  "/:id/toggle-publish",
  authenticate, requireRole("admin"),
  ctrl.togglePublish
);

// ─── Reviews nested under product ─────────────────────────────────────────────
router.get("/:productId/reviews", rev.listForProduct);

router.post(
  "/:productId/reviews",
  authenticate, requireRole("investor"),
  [
    body("rating").isInt({ min: 1, max: 5 }),
    body("interestLevel").isIn(["Low", "Medium", "High"]),
    body("city").notEmpty(),
    body("areaType").isIn(["urban", "rural"]),
    body("comment").optional().isString(),
  ],
  validate,
  rev.create
);

module.exports = router;
