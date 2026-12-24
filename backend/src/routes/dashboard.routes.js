const router = require("express").Router();
const controller = require("../controllers/dashboard.controller");
const { protect } = require("../middleware/auth.middleware");

router.get("/stats", protect, controller.stats);

module.exports = router;
