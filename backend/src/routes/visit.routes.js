const router = require("express").Router();
const { body, param } = require("express-validator");
const controller = require("../controllers/visit.controller");
const { protect } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");
const { validateRequest } = require("../middleware/validation.middleware");

router.use(protect);

router.get("/", controller.list);
router.get("/:id", [param("id").isMongoId()], validateRequest, controller.getOne);
router.post("/", [
  body("visitor").isMongoId().withMessage("A valid visitor ID is required."),
  body("hostName").trim().notEmpty().withMessage("Host name is required."),
  body("department").trim().notEmpty().withMessage("Department is required."),
  body("purpose").trim().notEmpty().withMessage("Purpose is required."),
  body("notes").optional().isString()
], validateRequest, controller.checkIn);
router.patch("/:id/checkout", [param("id").isMongoId()], validateRequest, controller.checkOut);
router.put("/:id", [
  param("id").isMongoId(),
  body("hostName").optional().trim().notEmpty(),
  body("department").optional().trim().notEmpty(),
  body("purpose").optional().trim().notEmpty(),
  body("notes").optional().isString()
], validateRequest, controller.update);
router.delete("/:id", authorize("admin"), [param("id").isMongoId()], validateRequest, controller.remove);

module.exports = router;
