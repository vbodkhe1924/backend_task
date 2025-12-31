const axios = require("axios");
const { APIError } = require("../utils/errors");

const HF_API_URL_BASE = "https://api-inference.huggingface.co/models";

function buildInsightPrompt(token, marketData, historySnippet) {
  const base = {
    id: token.id,
    symbol: token.symbol,
    name: token.name,
    market_data: marketData,
    history: historySnippet,
  };

  return (
    "You are a crypto market analyst. " +
    "Given the following token data, respond ONLY with a compact JSON object with fields " +
    "`reasoning` (string) and `sentiment` (one of: Bearish, Neutral, Bullish). " +
    "Do not include any markdown or text outside JSON.\n\n" +
    "Token data:\n" +
    JSON.stringify(base, null, 2)
  );
}

function safeParseJsonFromModelOutput(text) {
  try {
    return JSON.parse(text);
  } catch (e) {
    // Try to extract JSON substring
    const firstBrace = text.indexOf("{");
    const lastBrace = text.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      const candidate = text.slice(firstBrace, lastBrace + 1);
      try {
        return JSON.parse(candidate);
      } catch (e2) {
        throw new APIError(502, "Model returned invalid JSON");
      }
    }
    throw new APIError(502, "Model returned invalid JSON");
  }
}

async function getTokenInsightFromModel(prompt) {
  const model = process.env.HF_MODEL || "mistralai/Mixtral-8x7B-Instruct-v0.1";
  const apiKey = process.env.HF_API_KEY;

  if (!apiKey) {
    throw new APIError(
      500,
      "HF_API_KEY is not set. Please configure Hugging Face API key."
    );
  }

  try {
    const res = await axios.post(
      `${HF_API_URL_BASE}/${encodeURIComponent(model)}`,
      {
        inputs: prompt,
        parameters: {
          max_new_tokens: 256,
          temperature: 0.3,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    const output = Array.isArray(res.data) ? res.data[0]?.generated_text : res.data;
    const text =
      typeof output === "string"
        ? output
        : output?.generated_text || JSON.stringify(output);

    const parsed = safeParseJsonFromModelOutput(text);

    if (
      typeof parsed.reasoning !== "string" ||
      typeof parsed.sentiment !== "string"
    ) {
      throw new APIError(
        502,
        "Model JSON missing required fields reasoning/sentiment"
      );
    }

    return {
      reasoning: parsed.reasoning,
      sentiment: parsed.sentiment,
      _raw: parsed,
      model: {
        provider: "huggingface",
        model,
      },
    };
  } catch (err) {
    if (err instanceof APIError) throw err;
    throw new APIError(
      err.response?.status || 502,
      "Failed to get insight from AI model",
      err.response?.data || err.message
    );
  }
}

module.exports = {
  buildInsightPrompt,
  getTokenInsightFromModel,
};


