/**
 * src/routes/admin.js
 */

const { Router } = require("express");
const ctrl = require("../controllers/adminController");
const { authenticate, requireRole } = require("../middleware/auth");

const router = Router();

// All admin routes require authentication + admin role
router.use(authenticate, requireRole("admin"));

router.get("/stats",              ctrl.stats);
router.get("/users",              ctrl.listUsers);
router.patch("/users/:id/role",   ctrl.updateRole);
router.delete("/users/:id",       ctrl.deleteUser);
router.post("/reset-demo",        ctrl.resetDemo);

module.exports = router;
