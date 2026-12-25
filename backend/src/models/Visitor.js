const mongoose = require("mongoose");

const ID_TYPES = ["National ID", "Passport", "Driver's License", "Other"];
// An empty box is stored as null, not as an empty string.
const emptyToNull = (value) => (value && String(value).trim()) || null;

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
    set: emptyToNull,
    validate: {
      validator: (value) => !value || ID_TYPES.includes(value),
      message: "Select a valid ID type"
    }
  },
  idNumber: { type: String, set: emptyToNull, uppercase: true },
  company: { type: String, trim: true, default: "", maxlength: 120 },
  branches: { type: [String], default: [], index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

visitorSchema.index({ fullName: "text", phone: 1, idNumber: 1 });
// ID numbers must be unique, but any number of visitors may have none.
visitorSchema.index(
  { idNumber: 1 },
  { unique: true, partialFilterExpression: { idNumber: { $type: "string" } } }
);

module.exports = mongoose.model("Visitor", visitorSchema);
