const request = require("supertest");
const app = require("../app");

jest.mock("../services/coingeckoService", () => ({
  fetchTokenMetadata: jest.fn().mockResolvedValue({
    id: "chainlink",
    symbol: "link",
    name: "Chainlink",
    market_data: {
      current_price: { usd: 7.23 },
      market_cap: { usd: 3500000000 },
      total_volume: { usd: 120000000 },
      price_change_percentage_24h: -1.2,
    },
  }),
  fetchTokenMarketChart: jest.fn().mockResolvedValue({
    prices: [],
    market_caps: [],
    total_volumes: [],
  }),
  extractMarketData: jest.fn((metadata) => ({
    current_price_usd: 7.23,
    market_cap_usd: 3500000000,
    total_volume_usd: 120000000,
    price_change_percentage_24h: -1.2,
  })),
}));

jest.mock("../services/aiService", () => ({
  buildInsightPrompt: jest.fn(() => "prompt"),
  getTokenInsightFromModel: jest.fn().mockResolvedValue({
    reasoning: "Generic market comment",
    sentiment: "Neutral",
    model: { provider: "huggingface", model: "dummy-model" },
  }),
}));

describe("POST /api/token/:id/insight", () => {
  it("returns combined token data and AI insight", async () => {
    const res = await request(app)
      .post("/api/token/chainlink/insight")
      .send({ vs_currency: "usd", history_days: 30 })
      .expect(200);

    expect(res.body.source).toBe("coingecko");
    expect(res.body.token.id).toBe("chainlink");
    expect(res.body.insight).toBeDefined();
    expect(res.body.model).toBeDefined();
  });
});


