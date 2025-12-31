const axios = require("axios");
const { APIError } = require("../utils/errors");

const COINGECKO_BASE_URL = "https://api.coingecko.com/api/v3";

async function fetchTokenMetadata(id) {
  try {
    const res = await axios.get(`${COINGECKO_BASE_URL}/coins/${id}`, {
      params: {
        localization: false,
        tickers: false,
        community_data: false,
        developer_data: false,
        sparkline: false,
      },
    });
    return res.data;
  } catch (err) {
    throw new APIError(
      err.response?.status || 502,
      "Failed to fetch token metadata from CoinGecko",
      err.response?.data || err.message
    );
  }
}

async function fetchTokenMarketChart(id, vsCurrency = "usd", days = 30) {
  try {
    const res = await axios.get(
      `${COINGECKO_BASE_URL}/coins/${id}/market_chart`,
      {
        params: {
          vs_currency: vsCurrency,
          days,
        },
      }
    );
    return res.data;
  } catch (err) {
    throw new APIError(
      err.response?.status || 502,
      "Failed to fetch token market chart from CoinGecko",
      err.response?.data || err.message
    );
  }
}

function extractMarketData(metadata, vsCurrency = "usd") {
  const marketData = metadata?.market_data || {};
  const price = marketData.current_price?.[vsCurrency] ?? null;
  const marketCap = marketData.market_cap?.[vsCurrency] ?? null;
  const volume = marketData.total_volume?.[vsCurrency] ?? null;
  const change24h = marketData.price_change_percentage_24h ?? null;

  return {
    current_price_usd: price,
    market_cap_usd: marketCap,
    total_volume_usd: volume,
    price_change_percentage_24h: change24h,
  };
}

module.exports = {
  fetchTokenMetadata,
  fetchTokenMarketChart,
  extractMarketData,
};


