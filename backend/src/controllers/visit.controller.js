const service = require("../services/visit.service");
const asyncHandler = require("../utils/asyncHandler");

const list = asyncHandler(async (req, res) => {
  const result = await service.listVisits(req.query, req.user);
  res.json({ success: true, data: result.items, pagination: result.pagination });
});

const getOne = asyncHandler(async (req, res) => {
  const visit = await service.getVisit(req.params.id, req.user);
  res.json({ success: true, data: { visit } });
});

const checkIn = asyncHandler(async (req, res) => {
  const visit = await service.checkIn(req.body, req.user);
  res.status(201).json({ success: true, message: "Visitor checked in.", data: { visit } });
});

const checkOut = asyncHandler(async (req, res) => {
  const visit = await service.checkout(req.params.id, req.user);
  res.json({ success: true, message: "Visitor checked out.", data: { visit } });
});

const update = asyncHandler(async (req, res) => {
  const visit = await service.updateVisit(req.params.id, req.body, req.user);
  res.json({ success: true, message: "Visit updated.", data: { visit } });
});

const remove = asyncHandler(async (req, res) => {
  await service.deleteVisit(req.params.id);
  res.json({ success: true, message: "Visit deleted." });
});

module.exports = { list, getOne, checkIn, checkOut, update, remove };
