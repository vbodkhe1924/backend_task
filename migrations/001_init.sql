-- Optional caching tables

CREATE TABLE IF NOT EXISTS token_cache (
  id TEXT PRIMARY KEY,
  coingecko_response JSONB NOT NULL,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS token_cache_fetched_at_idx
  ON token_cache (fetched_at DESC);

CREATE TABLE IF NOT EXISTS pnl_calculations (
  id SERIAL PRIMARY KEY,
  wallet TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


