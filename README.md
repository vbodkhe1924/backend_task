## Token Analytics Backend

Node.js/Express backend that exposes:

- **Token Insight API** combining CoinGecko market data with Hugging Face AI analysis.
- **HyperLiquid Wallet Daily PnL API** computing realized/unrealized PnL, fees, funding and equity.

### Tech Stack

- **Backend**: Node.js, Express
- **AI**: Hugging Face Inference API
- **Market Data**: CoinGecko API
- **PnL Source**: HyperLiquid public API
- **Database**: PostgreSQL (optional, for caching), via Docker Compose

---

## Getting Started

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd token-analytics-backend
npm install
```

### 2. Environment Variables

Create a `.env` file in the project root with:

```bash
PORT=3000

# PostgreSQL (optional)
DATABASE_URL=postgres://postgres:postgres@localhost:5432/token_analytics

# Hugging Face
HF_API_KEY=your_huggingface_api_key_here
HF_MODEL=mistralai/Mixtral-8x7B-Instruct-v0.1
```

> **Note**: Do not commit real API keys. Use `.env` locally and a `.env.example` in the repo.

You can get a free Hugging Face Inference API key from their website and choose any chat/instruct model.

### 3. Run with Docker (preferred)

```bash
docker-compose up --build
```

The API will be available at `http://localhost:3000`.

### 4. Run Locally (without Docker)

Make sure Postgres is running if you want caching (optional), then:

```bash
npm run dev
```

---

## APIs

### Token Insight API

- **Endpoint**: `POST /api/token/:id/insight`
- **Path params**:
  - `id`: CoinGecko token id, e.g. `chainlink`
- **Body (optional)**:

```json
{
  "vs_currency": "usd",
  "history_days": 30
}
```

- **Response (example)**:

```json
{
  "source": "coingecko",
  "token": {
    "id": "chainlink",
    "symbol": "link",
    "name": "Chainlink",
    "market_data": {
      "current_price_usd": 7.23,
      "market_cap_usd": 3500000000,
      "total_volume_usd": 120000000,
      "price_change_percentage_24h": -1.2
    }
  },
  "insight": {
    "reasoning": "Generic market comment",
    "sentiment": "Neutral"
  },
  "model": { "provider": "huggingface", "model": "mistralai/Mixtral-8x7B-Instruct-v0.1" }
}
```

If the AI model fails or is misconfigured, you still get token data with:

```json
{
  "insight": null,
  "model": null,
  "warning": "AI insight unavailable"
}
```

### HyperLiquid Wallet Daily PnL API

- **Endpoint**: `GET /api/hyperliquid/:wallet/pnl?start=YYYY-MM-DD&end=YYYY-MM-DD`
- **Path params**:
  - `wallet`: HyperLiquid wallet identifier
- **Query params**:
  - `start`: start date (inclusive)
  - `end`: end date (inclusive)

- **Response (example shape)**:

```json
{
  "wallet": "0xabc123...",
  "start": "2025-08-01",
  "end": "2025-08-03",
  "daily": [
    {
      "date": "2025-08-01",
      "realized_pnl_usd": 120.5,
      "unrealized_pnl_usd": -15.3,
      "fees_usd": 2.1,
      "funding_usd": -0.5,
      "net_pnl_usd": 102.6,
      "equity_usd": 10102.6
    }
  ],
  "summary": {
    "total_realized_usd": 120.5,
    "total_unrealized_usd": -25.3,
    "total_fees_usd": 3.3,
    "total_funding_usd": -0.8,
    "net_pnl_usd": 91.1
  },
  "diagnostics": {
    "data_source": "hyperliquid_api",
    "last_api_call": "2025-09-22T12:00:00Z",
    "notes": "PnL calculated using aggregated event data; unrealized PnL on end date only"
  }
}
```

If no activity is found for the wallet/date range, the API returns HTTP 404 with an empty `daily` array and helpful diagnostics.

---

## AI Integration Details

- Uses Hugging Face Inference API over HTTP.
- Builds a structured prompt combining:
  - CoinGecko token metadata
  - Current market data
  - Recent price/volume history snapshot
- The model is instructed to return **only JSON** with:
  - `reasoning`: short text
  - `sentiment`: `Bearish`, `Neutral`, or `Bullish`
- The backend validates and parses the JSON and fails gracefully on malformed outputs.

To switch models, change `HF_MODEL` in `.env`.

---

## HyperLiquid Data & PnL Logic

- Fetches wallet data from HyperLiquid public APIs (fills, positions, funding).
- Normalizes into:
  - **Realized PnL** from closed trades per day.
  - **Unrealized PnL** from current open positions, marked on the end date.
  - **Fees** derived from trade fees and explicit fee events.
  - **Funding** from funding payment history.
- Aggregates by date and computes:
  - `net_pnl_usd = realized + unrealized - fees + funding`
  - Daily `equity_usd` from a notional starting equity (default 10000 USD).

The PnL engine lives in `src/models/pnlModel.js` and can be unit tested in isolation.

---

## Testing

- Tests use **Jest** and **supertest**.

```bash
npm test
```

Coverage includes:

- PnL calculations (`src/tests/pnlModel.test.js`)
- Token insight controller with mocked CoinGecko + AI services (`src/tests/token.test.js`)
- Additional structure tests for HyperLiquid PnL (`src/tests/hyperliquid.test.js`)

---

## Postman Collection

A ready-to-use Postman collection is provided at:

- `postman/collection.json`

Import it into Postman to try:

- Token insight for `chainlink`
- HyperLiquid wallet PnL for any wallet and date range


