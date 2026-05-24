/**
 * src/routes/compare.js
 */

const { Router } = require("express");
const ctrl = require("../controllers/compareController");
const { authenticate } = require("../middleware/auth");

const router = Router();

router.get("/",               authenticate, ctrl.list);
router.post("/:productId",    authenticate, ctrl.add);
router.delete("/",            authenticate, ctrl.clear);
router.delete("/:productId",  authenticate, ctrl.remove);

module.exports = router;
