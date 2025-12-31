const express = require("express");
const router = express.Router();

const { getTokenInsight } = require("../controllers/tokenController");
const { validateTokenInsightRequest } = require("../utils/validation");

router.post("/:id/insight", validateTokenInsightRequest, getTokenInsight);

module.exports = router;


