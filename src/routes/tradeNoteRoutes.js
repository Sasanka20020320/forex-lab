const express = require("express");
const router = express.Router();

const {
    getTradeNotes,
    getTradeNoteById,
    createTradeNote,
    updateTradeNote,
    deleteTradeNote
} = require("../controllers/tradeNoteController");

// Get all journal notes
router.get("/", getTradeNotes);

// Get journal note by ID
router.get("/:id", getTradeNoteById);

// Create journal note
router.post("/", createTradeNote);

// Update journal note
router.put("/:id", updateTradeNote);

// Delete journal note
router.delete("/:id", deleteTradeNote);

module.exports = router;