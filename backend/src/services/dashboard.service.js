const Visit = require("../models/Visit");
const { branchScope } = require("../utils/branch");

function startOfDay(date) {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
}

function startOfWeek(date) {
  const value = startOfDay(date);
  const day = value.getDay();
  value.setDate(value.getDate() - day);
  return value;
}

function startOfMonth(date) {
  const value = startOfDay(date);
  value.setDate(1);
  return value;
}

async function getDashboardStats(user, requestedBranch) {
  const branch = branchScope(user, requestedBranch);
  const only = branch ? { branch } : {};
  const now = new Date();
  const today = startOfDay(now);
  const week = startOfWeek(now);
  const month = startOfMonth(now);

  const [visitorsInside, visitsToday, visitsThisWeek, visitsThisMonth, recentVisits] =
    await Promise.all([
      Visit.countDocuments({ ...only, status: "checked-in" }),
      Visit.countDocuments({ ...only, checkInTime: { $gte: today, $lte: now } }),
      Visit.countDocuments({ ...only, checkInTime: { $gte: week, $lte: now } }),
      Visit.countDocuments({ ...only, checkInTime: { $gte: month, $lte: now } }),
      Visit.find(only).populate("visitor", "fullName phone")
        .populate("handledBy", "name")
        .sort({ checkInTime: -1 }).limit(8)
    ]);

  return { visitorsInside, visitsToday, visitsThisWeek, visitsThisMonth, recentVisits };
}

module.exports = { getDashboardStats };
