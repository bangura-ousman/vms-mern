const service = require("../services/dashboard.service");
const asyncHandler = require("../utils/asyncHandler");

const stats = asyncHandler(async (req, res) => {
  const data = await service.getDashboardStats();
  res.json({ success: true, data });
});

module.exports = { stats };
