const Visitor = require("../models/Visitor");
const Visit = require("../models/Visit");
const { branchScope } = require("../utils/branch");
const { getPagination, paginationMeta } = require("../utils/apiFeatures");

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function pickVisitorFields(data) {
  const fields = {};
  for (const key of ["fullName", "phone", "email", "idType", "idNumber", "company"]) {
    if (data[key] !== undefined) fields[key] = data[key];
  }
  return fields;
}

async function listVisitors(query, user) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  const branch = branchScope(user, query.branch);
  if (branch) filter.branches = branch;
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

async function getVisitor(id, user) {
  const branch = branchScope(user);
  const visitor = await Visitor.findOne({ _id: id, ...(branch && { branches: branch }) })
    .populate("createdBy", "name email");
  if (!visitor) {
    const error = new Error("Visitor not found.");
    error.statusCode = 404;
    throw error;
  }
  const visits = await Visit.find({ visitor: id, ...(branch && { branch }) })
    .populate("handledBy", "name email")
    .sort({ checkInTime: -1 });
  return { visitor, visits };
}

async function createVisitor(data, user) {
  const branch = branchScope(user);
  const fields = pickVisitorFields(data);
  if (branch && fields.idNumber) {
    // A person already registered at another branch is shared with this one, not duplicated.
    const existing = await Visitor.findOne({
      idType: fields.idType,
      idNumber: String(fields.idNumber).trim().toUpperCase()
    });
    if (existing && !existing.branches.includes(branch)) {
      existing.branches.push(branch);
      await existing.save();
      return existing;
    }
  }
  return Visitor.create({ ...fields, branches: branch ? [branch] : [], createdBy: user._id });
}

async function updateVisitor(id, data, user) {
  const branch = branchScope(user);
  const visitor = await Visitor.findOneAndUpdate(
    { _id: id, ...(branch && { branches: branch }) },
    pickVisitorFields(data),
    { new: true, runValidators: true }
  ).populate("createdBy", "name email");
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
