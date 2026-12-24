const mongoose = require("mongoose");

const visitSchema = new mongoose.Schema({
  visitor: { type: mongoose.Schema.Types.ObjectId, ref: "Visitor", required: true },
  hostName: { type: String, required: true, trim: true, maxlength: 120 },
  department: { type: String, required: true, trim: true, maxlength: 120 },
  purpose: { type: String, required: true, trim: true, maxlength: 500 },
  status: { type: String, enum: ["checked-in", "checked-out"], default: "checked-in" },
  checkInTime: { type: Date, default: Date.now, required: true },
  checkOutTime: { type: Date, default: null },
  handledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  branch: { type: String, trim: true, default: "", index: true },
  notes: { type: String, trim: true, default: "", maxlength: 1000 }
}, { timestamps: true });

visitSchema.index({ status: 1, checkInTime: -1 });
visitSchema.index({ visitor: 1, status: 1 });

module.exports = mongoose.model("Visit", visitSchema);
