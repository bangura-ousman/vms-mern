const jwt = require("jsonwebtoken");
const User = require("../models/User");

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

module.exports = { register, login };
