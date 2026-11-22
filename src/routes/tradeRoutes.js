const express = require("express");
const router = express.Router();

const { getTrades, getTradeById, createTrade, updateTrade, deleteTrade } = require("../controllers/tradeController");

// GET all trades
router.get('/', getTrades);

// GET trade by ID
router.get('/:id', getTradeById);

// Create a trade
router.post('/', createTrade);

// Update a trade
router.put('/:id', updateTrade);

// Delete a trade
router.delete('/:id', deleteTrade);

module.exports = router;