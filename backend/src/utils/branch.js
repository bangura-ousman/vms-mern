// Admins may see every branch (or filter to one). Receptionists only ever get their own.
function branchScope(user, requested) {
  if (user.role === "admin") return typeof requested === "string" && requested ? requested : null;
  if (!user.branch) {
    const error = new Error("Your account has no branch yet. Ask an administrator to assign one.");
    error.statusCode = 403;
    throw error;
  }
  return user.branch;
}

module.exports = { branchScope };
