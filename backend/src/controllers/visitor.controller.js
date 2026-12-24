const service = require("../services/visitor.service");
const asyncHandler = require("../utils/asyncHandler");

const list = asyncHandler(async (req, res) => {
  const result = await service.listVisitors(req.query, req.user);
  res.json({ success: true, data: result.items, pagination: result.pagination });
});

const getOne = asyncHandler(async (req, res) => {
  const result = await service.getVisitor(req.params.id, req.user);
  res.json({ success: true, data: result });
});

const create = asyncHandler(async (req, res) => {
  const visitor = await service.createVisitor(req.body, req.user);
  res.status(201).json({ success: true, message: "Visitor registered.", data: { visitor } });
});

const update = asyncHandler(async (req, res) => {
  const visitor = await service.updateVisitor(req.params.id, req.body, req.user);
  res.json({ success: true, message: "Visitor updated.", data: { visitor } });
});

const remove = asyncHandler(async (req, res) => {
  await service.deleteVisitor(req.params.id);
  res.json({ success: true, message: "Visitor deleted." });
});

module.exports = { list, getOne, create, update, remove };
