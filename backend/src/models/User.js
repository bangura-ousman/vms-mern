const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email address"]
  },
  password: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ["admin", "receptionist"], default: "receptionist" },
  isActive: { type: Boolean, default: true },
  branch: { type: String, trim: true, default: "" },
  resetTokenHash: { type: String, select: false },
  resetTokenExpires: { type: Date, select: false }
}, { timestamps: true });

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  // Any password change cancels an outstanding reset link.
  this.resetTokenHash = undefined;
  this.resetTokenExpires = undefined;
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toJSON = function toJSON() {
  const user = this.toObject();
  delete user.password;
  delete user.resetTokenHash;
  delete user.resetTokenExpires;
  delete user.__v;
  return user;
};

module.exports = mongoose.model("User", userSchema);
