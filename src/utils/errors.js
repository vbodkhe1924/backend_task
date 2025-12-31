class APIError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = "APIError";
    this.status = status || 500;
    this.details = details;
  }
}

class ValidationError extends APIError {
  constructor(message, details) {
    super(400, message, details);
    this.name = "ValidationError";
  }
}

// Express error-handling middleware
function errorHandler(err, req, res, next) {
  console.error(err);
  if (err instanceof APIError) {
    return res.status(err.status).json({
      error: err.message,
      details: err.details || null,
    });
  }

  return res.status(500).json({
    error: "Internal Server Error",
  });
}

module.exports = {
  APIError,
  ValidationError,
  errorHandler,
};


