const mongoose = require("mongoose");
const Visit = require("../models/Visit");
const Visitor = require("../models/Visitor");
const { getPagination, paginationMeta } = require("../utils/apiFeatures");

async function listVisits(query) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};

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

async function getVisit(id) {
  const visit = await Visit.findById(id)
    .populate("visitor")
    .populate("handledBy", "name email");
  if (!visit) {
    const error = new Error("Visit not found.");
    error.statusCode = 404;
    throw error;
  }
  return visit;
}

async function checkIn(data, userId) {
  if (!mongoose.isValidObjectId(data.visitor)) {
    const error = new Error("Invalid visitor ID.");
    error.statusCode = 400;
    throw error;
  }
  const visitor = await Visitor.findById(data.visitor);
  if (!visitor) {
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
    ...data,
    status: "checked-in",
    checkInTime: new Date(),
    checkOutTime: null,
    handledBy: userId
  });
  return getVisit(visit._id);
}

async function checkout(id) {
  const visit = await Visit.findById(id);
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
  return getVisit(visit._id);
}

async function updateVisit(id, data) {
  const visit = await Visit.findById(id);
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
  // Status and timestamps are controlled by check-in/check-out endpoints.
  delete data.status;
  delete data.checkInTime;
  delete data.checkOutTime;
  Object.assign(visit, data);
  await visit.save();
  return getVisit(visit._id);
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
