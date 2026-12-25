const router = require("express").Router();
const { body } = require("express-validator");
const controller = require("../controllers/auth.controller");
const { protect } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");
const userController = require("../controllers/user.controller");
const { validateRequest } = require("../middleware/validation.middleware");
const { loginLimiter, resetLimiter } = require("../middleware/rateLimit.middleware");


// Only an admin can create accounts.
router.post("/register", protect, authorize("admin"), [
  body("name").trim().notEmpty().withMessage("Name is required."),
  body("email").isEmail().withMessage("A valid email is required."),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters.")
], validateRequest, userController.create);

router.post("/login",loginLimiter, [
  body("email").isEmail().withMessage("A valid email is required."),
  body("password").notEmpty().withMessage("Password is required.")
], validateRequest, controller.login);

router.get("/me", protect, controller.me);

router.post("/forgot-password", resetLimiter, [
  body("email").isEmail().withMessage("A valid email is required.")
], validateRequest, controller.forgotPassword);

router.post("/reset-password", resetLimiter, [
  body("token").notEmpty().withMessage("Reset token is required."),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters.")
], validateRequest, controller.resetPassword);

router.patch("/password", protect, loginLimiter, [
  body("currentPassword").notEmpty().withMessage("Current password is required."),
  body("newPassword").isLength({ min: 6 }).withMessage("New password must be at least 6 characters.")
], validateRequest, controller.changePassword);

module.exports = router;
