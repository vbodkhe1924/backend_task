const express = require("express");
const router = express.Router();

const { getWalletPnl } = require("../controllers/hyperliquidController");
const { validateHyperliquidPnlRequest } = require("../utils/validation");

router.get("/:wallet/pnl", validateHyperliquidPnlRequest, getWalletPnl);

module.exports = router;


