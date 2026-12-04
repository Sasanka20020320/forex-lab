const express = require('express');
const cors = require("cors");
const helmet = require("helmet");
require("dotenv").config();

const pool = require("./src/config/db");

const app = express();

// Middleware
app.use(helmet());

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json({ limit: "10kb" }));

// Routes
const accountRoutes = require("./src/routes/accountRoutes");
const strategyRoutes = require("./src/routes/strategyRoutes");
const instrumentRoutes = require("./src/routes/instrumentRoutes");
const tradingSessionRoutes = require("./src/routes/tradingSessionRoutes");
const tradesRoutes = require("./src/routes/tradeRoutes");
const tradeNoteRoutes = require("./src/routes/tradeNoteRoutes");
const tagRoutes = require("./src/routes/tagRoutes");
const tradeTagRoutes = require("./src/routes/tradeTagRoutes");
const dashboardRoutes = require("./src/routes/dashboardRoutes");

// Health check endpoint
app.get("/api/health", async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT DATABASE() AS database_name, @@port AS port"
        );

        res.status(200).json({
            success: true,
            message: "ForexLab API is running",
            database: rows[0].database_name,
            databasePort: rows[0].port
        });
    } catch (error) {
        console.error("Health check failed:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

app.use("/api/accounts", accountRoutes);
app.use("/api/strategies", strategyRoutes);
app.use("/api/instruments", instrumentRoutes);
app.use("/api/trading-sessions", tradingSessionRoutes);
app.use("/api/trades", tradesRoutes);
app.use("/api/trade-notes", tradeNoteRoutes);
app.use("/api/tags", tagRoutes);
app.use("/api/trade-tags", tradeTagRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`ForexLab API running on port ${PORT}`);
});