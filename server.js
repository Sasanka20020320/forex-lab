const express = require('express');
require("dotenv").config();

const pool = require("./src/config/db");

const app = express();

// Middleware
app.use(express.json());

// Routes
const accountRoutes = require("./src/routes/accountRoutes");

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

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`ForexLab API running on port ${PORT}`);
});