const express = require('express');
const { getTradingSessions, getTradingSessionById, createTradingSession, updateTradingSession, deleteTradingSession } = require('../controllers/tradingSessionController');
const router = express.Router();

// GET all trading sessions
router.get('/', getTradingSessions);

// GET trading session by ID
router.get('/:id', getTradingSessionById);

// POST create trading session
router.post('/', createTradingSession);

// PUT update trading session
router.put('/:id', updateTradingSession);

// DELETE trading session
router.delete('/:id', deleteTradingSession);

module.exports = router;