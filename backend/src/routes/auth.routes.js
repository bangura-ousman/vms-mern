const router = require("express").Router();
const { body } = require("express-validator");
const controller = require("../controllers/auth.controller");
const { protect } = require("../middleware/auth.middleware");
const { validateRequest } = require("../middleware/validation.middleware");
const { loginLimiter } = require("../middleware/rateLimit.middleware");


router.post("/register", [
  body("name").trim().notEmpty().withMessage("Name is required."),
  body("email").isEmail().withMessage("A valid email is required."),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters.")
], validateRequest, controller.register);

router.post("/login",loginLimiter, [
  body("email").isEmail().withMessage("A valid email is required."),
  body("password").notEmpty().withMessage("Password is required.")
], validateRequest, controller.login);

router.get("/me", protect, controller.me);

module.exports = router;
