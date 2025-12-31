const axios = require("axios");
const dayjs = require("dayjs");
const { APIError } = require("../utils/errors");

// HyperLiquid data API base (can be adjusted if their docs change)
const HYPERLIQUID_BASE_URL = "https://api.hyperliquid.xyz";

async function fetchWalletTrades(wallet, start, end) {
  try {
    // Placeholder endpoint; adjust according to latest HyperLiquid docs.
    const res = await axios.get(`${HYPERLIQUID_BASE_URL}/info/userFills`, {
      params: {
        user: wallet,
      },
    });
    const startTs = dayjs(start).startOf("day").valueOf();
    const endTs = dayjs(end).endOf("day").valueOf();
    return (res.data || []).filter(
      (t) => t.time >= startTs && t.time <= endTs
    );
  } catch (err) {
    throw new APIError(
      err.response?.status || 502,
      "Failed to fetch wallet trades from HyperLiquid",
      err.response?.data || err.message
    );
  }
}

async function fetchWalletPositions(wallet) {
  try {
    const res = await axios.get(`${HYPERLIQUID_BASE_URL}/info/userOpenPositions`, {
      params: {
        user: wallet,
      },
    });
    return res.data || [];
  } catch (err) {
    throw new APIError(
      err.response?.status || 502,
      "Failed to fetch wallet positions from HyperLiquid",
      err.response?.data || err.message
    );
  }
}

async function fetchWalletFunding(wallet, start, end) {
  try {
    const res = await axios.get(`${HYPERLIQUID_BASE_URL}/info/userFundingHistory`, {
      params: {
        user: wallet,
      },
    });
    const startTs = dayjs(start).startOf("day").valueOf();
    const endTs = dayjs(end).endOf("day").valueOf();
    return (res.data || []).filter(
      (f) => f.time >= startTs && f.time <= endTs
    );
  } catch (err) {
    throw new APIError(
      err.response?.status || 502,
      "Failed to fetch wallet funding from HyperLiquid",
      err.response?.data || err.message
    );
  }
}

async function fetchWalletFees(wallet, start, end) {
  try {
    // Fees are often embedded in fills; this is a placeholder to keep it explicit.
    const trades = await fetchWalletTrades(wallet, start, end);
    return trades.map((t) => ({
      time: t.time,
      asset: t.coin,
      feeUsd: t.feeUsd ?? 0,
    }));
  } catch (err) {
    if (err instanceof APIError) throw err;
    throw new APIError(
      err.response?.status || 502,
      "Failed to derive wallet fees from HyperLiquid",
      err.response?.data || err.message
    );
  }
}

async function fetchDailyClosePrices() {
  // In a real implementation, you would fetch per-asset close prices.
  // For this assignment, we assume positions and trades already include USD PnL values,
  // so we do not need additional price endpoints.
  return {};
}

module.exports = {
  fetchWalletTrades,
  fetchWalletPositions,
  fetchWalletFunding,
  fetchWalletFees,
  fetchDailyClosePrices,
};


