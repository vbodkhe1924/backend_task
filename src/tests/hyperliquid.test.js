const { calculateDailyPnl } = require("../models/pnlModel");

describe("HyperLiquid PnL model integration", () => {
  it("matches the example structure from the assignment", () => {
    const start = "2025-08-01";
    const end = "2025-08-02";

    const trades = [
      {
        time: new Date("2025-08-01T10:00:00Z").getTime(),
        usdPnl: 120.5,
        feeUsd: 2.1,
      },
    ];
    const positions = [
      {
        unrealizedPnlUsd: -10,
      },
    ];
    const funding = [
      {
        time: new Date("2025-08-01T12:00:00Z").getTime(),
        fundingUsd: -0.5,
      },
      {
        time: new Date("2025-08-02T12:00:00Z").getTime(),
        fundingUsd: -0.3,
      },
    ];

    const { daily, summary } = calculateDailyPnl({
      trades,
      positions,
      funding,
      fees: [],
      start,
      end,
      startingEquity: 10000,
    });

    expect(Array.isArray(daily)).toBe(true);
    expect(daily[0]).toHaveProperty("date");
    expect(daily[0]).toHaveProperty("realized_pnl_usd");
    expect(summary).toHaveProperty("total_realized_usd");
  });
});


