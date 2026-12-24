const User = require("../models/User");
const { getPagination, paginationMeta } = require("../utils/apiFeatures");

async function listUsers(query) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), "i");
    filter.$or = [{ name: regex }, { email: regex }];
  }
  if (query.role && ["admin", "receptionist"].includes(query.role)) filter.role = query.role;
  if (query.isActive === "true" || query.isActive === "false") filter.isActive = query.isActive === "true";

  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter)
  ]);
  return { items, pagination: paginationMeta(total, page, limit) };
}

function pickUserFields(data) {
  const fields = {};
  for (const key of ["name", "email", "password", "role", "isActive", "branch"]) {
    if (data[key] !== undefined) fields[key] = data[key];
  }
  return fields;
}

function requireBranch(role, branch) {
  if (role !== "admin" && !String(branch || "").trim()) {
    const error = new Error("Select a branch for this receptionist.");
    error.statusCode = 400;
    throw error;
  }
}

async function createUser(data) {
  const fields = pickUserFields(data);
  requireBranch(fields.role, fields.branch);
  if (fields.role === "admin") fields.branch = "";
  const user = await User.create(fields);
  return user;
}

async function updateUser(id, data, currentUserId) {
  if (id === String(currentUserId) && data.isActive === false) {
    const error = new Error("You cannot deactivate your own account.");
    error.statusCode = 400;
    throw error;
  }
  if (id === String(currentUserId) && data.role && data.role !== "admin") {
    const error = new Error("You cannot remove your own admin role.");
    error.statusCode = 400;
    throw error;
  }
  const user = await User.findById(id);
  if (!user) {
    const error = new Error("Staff user not found.");
    error.statusCode = 404;
    throw error;
  }
  Object.assign(user, pickUserFields(data));
  requireBranch(user.role, user.branch);
  if (user.role === "admin") user.branch = "";
  await user.save();
  return user;
}

async function deleteUser(id, currentUserId) {
  if (id === String(currentUserId)) {
    const error = new Error("You cannot delete your own account.");
    error.statusCode = 400;
    throw error;
  }
  const user = await User.findByIdAndDelete(id);
  if (!user) {
    const error = new Error("Staff user not found.");
    error.statusCode = 404;
    throw error;
  }
  return user;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = { listUsers, createUser, updateUser, deleteUser };
