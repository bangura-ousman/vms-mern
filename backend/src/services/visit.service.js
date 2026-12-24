const mongoose = require("mongoose");
const Visit = require("../models/Visit");
const Visitor = require("../models/Visitor");
const { branchScope } = require("../utils/branch");
const { getPagination, paginationMeta } = require("../utils/apiFeatures");

async function listVisits(query, user) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  const branch = branchScope(user, query.branch);
  if (branch) filter.branch = branch;

  if (query.status && ["checked-in", "checked-out"].includes(query.status)) {
    filter.status = query.status;
  }
  if (query.from || query.to) {
    filter.checkInTime = {};
    if (query.from) {
      const from = new Date(query.from);
      if (!Number.isNaN(from.getTime())) filter.checkInTime.$gte = from;
    }
    if (query.to) {
      const to = new Date(query.to);
      if (!Number.isNaN(to.getTime())) {
        to.setHours(23, 59, 59, 999);
        filter.checkInTime.$lte = to;
      }
    }
    if (!Object.keys(filter.checkInTime).length) delete filter.checkInTime;
  }

  const [items, total] = await Promise.all([
    Visit.find(filter)
      .populate("visitor", "fullName phone idNumber company")
      .populate("handledBy", "name email")
      .sort({ checkInTime: -1 }).skip(skip).limit(limit),
    Visit.countDocuments(filter)
  ]);
  return { items, pagination: paginationMeta(total, page, limit) };
}

// Finds a visit only if this user's branch is allowed to see it.
function visitQuery(id, user) {
  const branch = branchScope(user);
  return Visit.findOne({ _id: id, ...(branch && { branch }) });
}

async function getVisit(id, user) {
  const visit = await visitQuery(id, user)
    .populate("visitor")
    .populate("handledBy", "name email");
  if (!visit) {
    const error = new Error("Visit not found.");
    error.statusCode = 404;
    throw error;
  }
  return visit;
}

async function checkIn(data, user) {
  if (!mongoose.isValidObjectId(data.visitor)) {
    const error = new Error("Invalid visitor ID.");
    error.statusCode = 400;
    throw error;
  }
  const branch = branchScope(user, data.branch);
  if (!branch) {
    const error = new Error("Select the branch for this visit.");
    error.statusCode = 400;
    throw error;
  }
  const visitor = await Visitor.findById(data.visitor);
  if (!visitor || (user.role !== "admin" && !visitor.branches.includes(branch))) {
    const error = new Error("Visitor not found.");
    error.statusCode = 404;
    throw error;
  }

  const activeVisit = await Visit.findOne({ visitor: data.visitor, status: "checked-in" });
  if (activeVisit) {
    const error = new Error("This visitor already has an active visit.");
    error.statusCode = 409;
    throw error;
  }

  const visit = await Visit.create({
    visitor: data.visitor,
    hostName: data.hostName,
    department: data.department,
    purpose: data.purpose,
    notes: data.notes,
    branch,
    status: "checked-in",
    checkInTime: new Date(),
    checkOutTime: null,
    handledBy: user._id
  });
  await Visitor.updateOne({ _id: visitor._id }, { $addToSet: { branches: branch } });
  return getVisit(visit._id, user);
}

async function checkout(id, user) {
  const visit = await visitQuery(id, user);
  if (!visit) {
    const error = new Error("Visit not found.");
    error.statusCode = 404;
    throw error;
  }
  if (visit.status === "checked-out" || visit.checkOutTime) {
    const error = new Error("This visit has already been checked out.");
    error.statusCode = 409;
    throw error;
  }

  visit.status = "checked-out";
  visit.checkOutTime = new Date();
  await visit.save();
  return getVisit(visit._id, user);
}

async function updateVisit(id, data, user) {
  const visit = await visitQuery(id, user);
  if (!visit) {
    const error = new Error("Visit not found.");
    error.statusCode = 404;
    throw error;
  }
  if (visit.status === "checked-out" && (data.status === "checked-in" || data.checkOutTime === null)) {
    const error = new Error("A checked-out visit cannot be reopened.");
    error.statusCode = 400;
    throw error;
  }
  // Status, timestamps, visitor and branch cannot be changed here.
  for (const key of ["hostName", "department", "purpose", "notes"]) {
    if (data[key] !== undefined) visit[key] = data[key];
  }
  await visit.save();
  return getVisit(visit._id, user);
}

async function deleteVisit(id) {
  const visit = await Visit.findByIdAndDelete(id);
  if (!visit) {
    const error = new Error("Visit not found.");
    error.statusCode = 404;
    throw error;
  }
  return visit;
}

module.exports = { listVisits, getVisit, checkIn, checkout, updateVisit, deleteVisit };
