const express = require("express");
const router = express.Router();

const {
    getDashboardSummary,
    getRecentTrades,
    getMonthlyProfitLoss,
    getInstrumentPerformance,
    getSessionPerformance,
    getTradeStatistics
} = require("../controllers/dashboardController");

router.get("/summary", getDashboardSummary);
router.get("/recent-trades", getRecentTrades);
router.get("/monthly-profit-loss", getMonthlyProfitLoss);
router.get("/instrument-performance", getInstrumentPerformance);
router.get("/session-performance", getSessionPerformance);
router.get("/trade-statistics", getTradeStatistics);

module.exports = router;