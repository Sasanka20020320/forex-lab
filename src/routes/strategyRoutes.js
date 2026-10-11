const express = require('express');
const router = express.Router();

const { getStrategies, getStrategyById, createStrategy, updateStrategy, deleteStrategy } = require("../controllers/strategyController");

// GET all strategies
router.get('/', getStrategies);

// GET strategy by ID
router.get('/:id', getStrategyById);

// Create strategy
router.post("/", createStrategy);

// Update strategy
router.put('/:id', updateStrategy);

// Delete strategy
router.delete('/:id', deleteStrategy);

module.exports = router;