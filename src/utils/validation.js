const dayjs = require("dayjs");
const { ValidationError } = require("./errors");

function validateTokenInsightRequest(req, res, next) {
  const { id } = req.params;
  const { vs_currency, history_days } = req.body || {};

  if (!id || typeof id !== "string") {
    return next(new ValidationError("Token id is required in path params"));
  }

  if (vs_currency && typeof vs_currency !== "string") {
    return next(new ValidationError("vs_currency must be a string if provided"));
  }

  if (
    history_days !== undefined &&
    (typeof history_days !== "number" || history_days <= 0)
  ) {
    return next(
      new ValidationError("history_days must be a positive number if provided")
    );
  }

  next();
}

function isValidDateString(value) {
  return dayjs(value, "YYYY-MM-DD", true).isValid();
}

function validateHyperliquidPnlRequest(req, res, next) {
  const { wallet } = req.params;
  const { start, end } = req.query;

  if (!wallet || typeof wallet !== "string") {
    return next(new ValidationError("wallet is required in path params"));
  }

  if (!start || !end) {
    return next(
      new ValidationError("start and end query parameters are required")
    );
  }

  if (!isValidDateString(start) || !isValidDateString(end)) {
    return next(
      new ValidationError("start and end must be in YYYY-MM-DD format")
    );
  }

  if (dayjs(end).isBefore(dayjs(start))) {
    return next(
      new ValidationError("end date must be on or after the start date")
    );
  }

  next();
}

module.exports = {
  validateTokenInsightRequest,
  validateHyperliquidPnlRequest,
};


