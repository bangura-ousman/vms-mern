const router = require("express").Router();
const { body, param } = require("express-validator");
const controller = require("../controllers/user.controller");
const { protect } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");
const { validateRequest } = require("../middleware/validation.middleware");

router.use(protect, authorize("admin"));

router.get("/", controller.list);
router.get("/:id", [param("id").isMongoId().withMessage("Invalid user ID.")], validateRequest, controller.getOne);
router.post("/", [
  body("name").trim().notEmpty().withMessage("Name is required."),
  body("email").isEmail().withMessage("Valid email is required."),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters."),
  body("role").optional().isIn(["admin", "receptionist"]).withMessage("Invalid role.")
], validateRequest, controller.create);
router.put("/:id", [
  param("id").isMongoId(),
  body("name").optional().trim().notEmpty(),
  body("email").optional().isEmail(),
  body("password").optional().isLength({ min: 6 }),
  body("role").optional().isIn(["admin", "receptionist"]),
  body("isActive").optional().isBoolean()
], validateRequest, controller.update);
router.delete("/:id", [param("id").isMongoId()], validateRequest, controller.remove);

module.exports = router;
