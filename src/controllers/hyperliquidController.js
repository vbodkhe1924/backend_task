const {
  fetchWalletTrades,
  fetchWalletPositions,
  fetchWalletFunding,
  fetchWalletFees,
} = require("../services/hyperliquidService");
const { calculateDailyPnl } = require("../models/pnlModel");

async function getWalletPnl(req, res, next) {
  const { wallet } = req.params;
  const { start, end } = req.query;

  try {
    const [trades, positions, funding, fees] = await Promise.all([
      fetchWalletTrades(wallet, start, end),
      fetchWalletPositions(wallet),
      fetchWalletFunding(wallet, start, end),
      fetchWalletFees(wallet, start, end),
    ]);

    if (
      (!trades || trades.length === 0) &&
      (!positions || positions.length === 0) &&
      (!funding || funding.length === 0)
    ) {
      return res.status(404).json({
        wallet,
        start,
        end,
        daily: [],
        summary: null,
        diagnostics: {
          data_source: "hyperliquid_api",
          last_api_call: new Date().toISOString(),
          notes: "No data found for wallet in given date range",
        },
      });
    }

    const { daily, summary } = calculateDailyPnl({
      trades,
      positions,
      funding,
      fees,
      start,
      end,
    });

    return res.json({
      wallet,
      start,
      end,
      daily,
      summary,
      diagnostics: {
        data_source: "hyperliquid_api",
        last_api_call: new Date().toISOString(),
        notes: "PnL calculated using aggregated event data; unrealized PnL on end date only",
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getWalletPnl,
};


