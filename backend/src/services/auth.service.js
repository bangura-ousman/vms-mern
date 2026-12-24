const jwt = require("jsonwebtoken");
const User = require("../models/User");
const crypto = require("crypto");
const { sendResetEmail } = require("../utils/email");

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

function signToken(userId) {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not configured.");
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d"
  });
}

async function register(data) {
  const existing = await User.findOne({ email: data.email.toLowerCase() });
  if (existing) {
    const error = new Error("An account with this email already exists.");
    error.statusCode = 409;
    throw error;
  }

  // Public registration can never assign an admin role.
  const user = await User.create({
    name: data.name,
    email: data.email,
    password: data.password,
    role: "receptionist"
  });

  return { user, token: signToken(user._id) };
}

async function login(email, password) {
  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    const error = new Error("Invalid email or password.");
    error.statusCode = 401;
    throw error;
  }
  if (!user.isActive) {
    const error = new Error("Your account has been deactivated. Contact an administrator.");
    error.statusCode = 403;
    throw error;
  }
  return { user, token: signToken(user._id) };
}

async function changePassword(userId, currentPassword, newPassword) {
  const user = await User.findById(userId).select("+password");
  if (!(await user.comparePassword(currentPassword))) {
    const error = new Error("Your current password is incorrect.");
    error.statusCode = 400;
    throw error;
  }
  user.password = newPassword;
  await user.save();
}

async function forgotPassword(email) {
  const user = await User.findOne({ email: String(email).toLowerCase().trim(), isActive: true });
  if (!user) return; // the reply is the same either way, so emails cannot be probed
  const token = crypto.randomBytes(32).toString("hex");
  await User.updateOne({ _id: user._id }, {
    resetTokenHash: hashToken(token),
    resetTokenExpires: new Date(Date.now() + 30 * 60 * 1000)
  });
  const base = (process.env.APP_URL || "http://localhost:5173").replace(/\/+$/, "");
  sendResetEmail(user.email, user.name, `${base}/reset-password?token=${token}`)
    .catch((error) => console.error("Reset email failed:", error.message));
}

async function resetPassword(token, password) {
  const user = await User.findOne({
    resetTokenHash: hashToken(String(token)),
    resetTokenExpires: { $gt: new Date() },
    isActive: true
  });
  if (!user) {
    const error = new Error("This reset link is invalid or has expired. Request a new one.");
    error.statusCode = 400;
    throw error;
  }
  user.password = password;
  await user.save();
}

module.exports = { register, login, changePassword, forgotPassword, resetPassword };
