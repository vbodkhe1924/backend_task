const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const tokenRoutes = require("./routes/tokenRoutes");
const hyperliquidRoutes = require("./routes/hyperliquidRoutes");
const { errorHandler } = require("./utils/errors");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/token", tokenRoutes);
app.use("/api/hyperliquid", hyperliquidRoutes);

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use(errorHandler);

const PORT = process.env.PORT || 3000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

module.exports = app;


