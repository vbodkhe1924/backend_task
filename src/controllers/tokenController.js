const {
  fetchTokenMetadata,
  fetchTokenMarketChart,
  extractMarketData,
} = require("../services/coingeckoService");
const {
  buildInsightPrompt,
  getTokenInsightFromModel,
} = require("../services/aiService");

async function getTokenInsight(req, res, next) {
  const { id } = req.params;
  const { vs_currency = "usd", history_days = 30 } = req.body || {};

  try {
    const [metadata, marketChart] = await Promise.all([
      fetchTokenMetadata(id),
      fetchTokenMarketChart(id, vs_currency, history_days),
    ]);

    const marketData = extractMarketData(metadata, vs_currency);

    const historySnippet = {
      prices: (marketChart?.prices || []).slice(-5),
      market_caps: (marketChart?.market_caps || []).slice(-5),
      total_volumes: (marketChart?.total_volumes || []).slice(-5),
    };

    const token = {
      id: metadata.id,
      symbol: metadata.symbol,
      name: metadata.name,
      market_data: marketData,
    };

    const prompt = buildInsightPrompt(token, marketData, historySnippet);

    let insight;
    try {
      const modelInsight = await getTokenInsightFromModel(prompt);
      insight = {
        reasoning: modelInsight.reasoning,
        sentiment: modelInsight.sentiment,
      };

      return res.json({
        source: "coingecko",
        token,
        insight,
        model: modelInsight.model,
      });
    } catch (modelErr) {
      console.error("AI model error, returning data without insight:", modelErr);
      return res.json({
        source: "coingecko",
        token,
        insight: null,
        model: null,
        warning: "AI insight unavailable",
      });
    }
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getTokenInsight,
};


