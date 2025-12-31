const { calculateDailyPnl } = require("../models/pnlModel");

describe("calculateDailyPnl", () => {
  it("aggregates trades, fees, funding and positions into daily PnL", () => {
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
    const fees = [];

    const { daily, summary } = calculateDailyPnl({
      trades,
      positions,
      funding,
      fees,
      start,
      end,
      startingEquity: 10000,
    });

    expect(daily).toHaveLength(2);
    const day1 = daily[0];
    const day2 = daily[1];

    expect(day1.date).toBe("2025-08-01");
    expect(day1.realized_pnl_usd).toBeCloseTo(120.5);
    expect(day1.fees_usd).toBeCloseTo(2.1);
    expect(day1.funding_usd).toBeCloseTo(-0.5);

    expect(day2.date).toBe("2025-08-02");
    expect(day2.unrealized_pnl_usd).toBeCloseTo(-10); // end-date unrealized
    expect(day2.funding_usd).toBeCloseTo(-0.3);

    expect(summary.net_pnl_usd).toBeCloseTo(
      day1.net_pnl_usd + day2.net_pnl_usd
    );
  });
});


