const service = require("../services/dashboard.service");
const asyncHandler = require("../utils/asyncHandler");

const stats = asyncHandler(async (req, res) => {
  const data = await service.getDashboardStats(req.user, req.query.branch);
  res.json({ success: true, data });
});

module.exports = { stats };
