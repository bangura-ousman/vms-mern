const mongoose = require("mongoose");

const visitorSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, maxlength: 120 },
  phone: { type: String, required: true, trim: true, maxlength: 30 },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    default: "",
    validate: {
      validator: (value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
      message: "Please provide a valid email address"
    }
  },
  idType: {
    type: String,
    required: true,
    trim: true,
    enum: ["National ID", "Passport", "Driver's License", "Other"]
  },
  idNumber: { type: String, required: true, trim: true, uppercase: true, unique: true },
  company: { type: String, trim: true, default: "", maxlength: 120 },
  branches: { type: [String], default: [], index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

visitorSchema.index({ fullName: "text", phone: 1, idNumber: 1 });

module.exports = mongoose.model("Visitor", visitorSchema);
