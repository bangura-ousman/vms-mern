const service = require("../services/user.service");
const asyncHandler = require("../utils/asyncHandler");

const list = asyncHandler(async (req, res) => {
  const result = await service.listUsers(req.query);
  res.json({ success: true, data: result.items, pagination: result.pagination });
});

const getOne = asyncHandler(async (req, res) => {
  const user = await require("../models/User").findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: "Staff user not found." });
  res.json({ success: true, data: { user } });
});

const create = asyncHandler(async (req, res) => {
  const user = await service.createUser(req.body);
  res.status(201).json({ success: true, message: "Staff account created.", data: { user } });
});

const update = asyncHandler(async (req, res) => {
  const user = await service.updateUser(req.params.id, req.body, req.user._id);
  res.json({ success: true, message: "Staff account updated.", data: { user } });
});

const remove = asyncHandler(async (req, res) => {
  await service.deleteUser(req.params.id, req.user._id);
  res.json({ success: true, message: "Staff account deleted." });
});

module.exports = { list, getOne, create, update, remove };
