const Visitor = require("../models/Visitor");
const Visit = require("../models/Visit");
const { getPagination, paginationMeta } = require("../utils/apiFeatures");

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function listVisitors(query) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), "i");
    filter.$or = [
      { fullName: regex }, { phone: regex }, { email: regex },
      { idNumber: regex }, { company: regex }
    ];
  }

  const [items, total] = await Promise.all([
    Visitor.find(filter).populate("createdBy", "name email role")
      .sort({ createdAt: -1 }).skip(skip).limit(limit),
    Visitor.countDocuments(filter)
  ]);
  return { items, pagination: paginationMeta(total, page, limit) };
}

async function getVisitor(id) {
  const visitor = await Visitor.findById(id).populate("createdBy", "name email");
  if (!visitor) {
    const error = new Error("Visitor not found.");
    error.statusCode = 404;
    throw error;
  }
  const visits = await Visit.find({ visitor: id })
    .populate("handledBy", "name email")
    .sort({ checkInTime: -1 });
  return { visitor, visits };
}

async function createVisitor(data, userId) {
  return Visitor.create({ ...data, createdBy: userId });
}

async function updateVisitor(id, data) {
  const visitor = await Visitor.findByIdAndUpdate(id, data, {
    new: true, runValidators: true
  }).populate("createdBy", "name email");
  if (!visitor) {
    const error = new Error("Visitor not found.");
    error.statusCode = 404;
    throw error;
  }
  return visitor;
}

async function deleteVisitor(id) {
  const visitor = await Visitor.findById(id);
  if (!visitor) {
    const error = new Error("Visitor not found.");
    error.statusCode = 404;
    throw error;
  }
  const visitCount = await Visit.countDocuments({ visitor: id });
  if (visitCount > 0) {
    const error = new Error("This visitor has visit history. Delete their visits first before deleting the visitor.");
    error.statusCode = 409;
    throw error;
  }
  await visitor.deleteOne();
  return visitor;
}

module.exports = { listVisitors, getVisitor, createVisitor, updateVisitor, deleteVisitor };
