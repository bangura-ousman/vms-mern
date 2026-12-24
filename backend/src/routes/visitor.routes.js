const router = require("express").Router();
const { body, param } = require("express-validator");
const controller = require("../controllers/visitor.controller");
const { protect } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");
const { validateRequest } = require("../middleware/validation.middleware");

router.use(protect);

const visitorRules = [
  body("fullName").trim().notEmpty().withMessage("Full name is required."),
  body("phone").trim().notEmpty().withMessage("Phone is required."),
  body("email").optional({ values: "falsy" }).isEmail().withMessage("Email must be valid."),
  body("idType").optional({ values: "falsy" }).isIn(["National ID", "Passport", "Driver's License", "Other"]).withMessage("Select a valid ID type."),
  body("idNumber").optional({ values: "falsy" }).trim(),
  body("company").optional().isString()
];

router.get("/", controller.list);
router.get("/:id", [param("id").isMongoId()], validateRequest, controller.getOne);
router.post("/", visitorRules, validateRequest, controller.create);
router.put("/:id", [
  param("id").isMongoId(),
  body("fullName").optional().trim().notEmpty(),
  body("phone").optional().trim().notEmpty(),
  body("email").optional({ values: "falsy" }).isEmail(),
  body("idType").optional({ values: "falsy" }).isIn(["National ID", "Passport", "Driver's License", "Other"]),
  body("idNumber").optional({ values: "falsy" }).trim(),
  body("company").optional().isString()
], validateRequest, controller.update);
router.delete("/:id", authorize("admin"), [param("id").isMongoId()], validateRequest, controller.remove);

module.exports = router;
