require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");
const connectDB = require("../config/db");

async function seedAdmin() {
  try {
    await connectDB();

    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !password) {
      throw new Error("Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in .env before seeding.");
    }
    if (password.length < 12) {
      throw new Error("For the initial administrator, use a password of at least 12 characters.");
    }

    const existingAdmin = await User.findOne({ role: "admin" });
    if (existingAdmin) {
      console.log(`An admin already exists (${existingAdmin.email}). No changes made.`);
      return;
    }

    const existingEmail = await User.findOne({ email: email.toLowerCase() });
    if (existingEmail) {
      throw new Error("ADMIN_EMAIL is already used by another account. Choose a different email.");
    }

    const admin = await User.create({ name, email, password, role: "admin", isActive: true });
    console.log(`Initial admin created: ${admin.email}`);
  } catch (error) {
    console.error("Admin seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin();
