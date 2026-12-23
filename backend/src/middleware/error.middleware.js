
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404);
  next(error);
};

const errorHandler = (err, req, res, next) => {
  let statusCode =
    res.statusCode && res.statusCode !== 200
      ? res.statusCode
      : err.statusCode || 500;

  let message = err.message || "Internal server error.";

  // Handle MongoDB duplicate-key errors.
  if (err.code === 11000) {
    statusCode = 409;

    const field = Object.keys(err.keyValue || {})[0];

    message =
      field === "email"
        ? "A staff account with this email already exists."
        : field === "idNumber"
          ? "A visitor with this identification number already exists."
          : "A record with this value already exists.";
  }

  const response = {
    success: false,
    message
  };

  // Only expose debugging details during development.
  if (process.env.NODE_ENV === "development") {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = {
  notFound,
  errorHandler
};
