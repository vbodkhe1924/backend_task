const dayjs = require("dayjs");

function dateKeyFromTimestamp(ts) {
  return dayjs(ts).format("YYYY-MM-DD");
}

function initDailyMap(start, end) {
  const map = {};
  let cursor = dayjs(start);
  const endDay = dayjs(end);
  while (cursor.isSameOrBefore(endDay, "day")) {
    map[cursor.format("YYYY-MM-DD")] = {
      realized_pnl_usd: 0,
      unrealized_pnl_usd: 0,
      fees_usd: 0,
      funding_usd: 0,
      net_pnl_usd: 0,
      equity_usd: null,
    };
    cursor = cursor.add(1, "day");
  }
  return map;
}

function calculateDailyPnl({
  trades,
  positions,
  funding,
  fees,
  start,
  end,
  startingEquity = 10000,
}) {
  const daily = initDailyMap(start, end);

  // Realized PnL from trades (assumes trade objects have usdPnl and feeUsd)
  trades.forEach((t) => {
    const d = dateKeyFromTimestamp(t.time);
    if (!daily[d]) return;
    const usdPnl = Number(t.usdPnl ?? 0);
    const feeUsd = Number(t.feeUsd ?? 0);
    daily[d].realized_pnl_usd += usdPnl;
    daily[d].fees_usd += feeUsd;
  });

  // Funding
  funding.forEach((f) => {
    const d = dateKeyFromTimestamp(f.time);
    if (!daily[d]) return;
    const fundingUsd = Number(f.fundingUsd ?? 0);
    daily[d].funding_usd += fundingUsd;
  });

  // Fees derived from explicit fee events (if provided separately)
  fees.forEach((f) => {
    const d = dateKeyFromTimestamp(f.time);
    if (!daily[d]) return;
    const feeUsd = Number(f.feeUsd ?? 0);
    daily[d].fees_usd += feeUsd;
  });

  // Unrealized PnL from open positions, marked on the end date only for simplicity
  const endKey = dayjs(end).format("YYYY-MM-DD");
  positions.forEach((p) => {
    const unrealized = Number(p.unrealizedPnlUsd ?? 0);
    if (daily[endKey]) {
      daily[endKey].unrealized_pnl_usd += unrealized;
    }
  });

  // Compute net PnL and equity progression
  let equity = startingEquity;
  const orderedDays = Object.keys(daily).sort();

  orderedDays.forEach((d) => {
    const row = daily[d];
    row.net_pnl_usd =
      row.realized_pnl_usd +
      row.unrealized_pnl_usd -
      row.fees_usd +
      row.funding_usd;
    equity += row.net_pnl_usd;
    row.equity_usd = equity;
  });

  const summary = {
    total_realized_usd: 0,
    total_unrealized_usd: 0,
    total_fees_usd: 0,
    total_funding_usd: 0,
    net_pnl_usd: 0,
  };

  orderedDays.forEach((d) => {
    const row = daily[d];
    summary.total_realized_usd += row.realized_pnl_usd;
    summary.total_unrealized_usd += row.unrealized_pnl_usd;
    summary.total_fees_usd += row.fees_usd;
    summary.total_funding_usd += row.funding_usd;
    summary.net_pnl_usd += row.net_pnl_usd;
  });

  return {
    daily: orderedDays.map((d) => ({
      date: d,
      ...daily[d],
    })),
    summary,
  };
}

module.exports = {
  calculateDailyPnl,
};


