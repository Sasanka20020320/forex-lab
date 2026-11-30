const express = require("express");
const router = express.Router();

const {
    getInstruments,
    getInstrumentById,
    createInstrument,
    updateInstrument,
    deleteInstrument
} = require("../controllers/instrumentController");

// GET all instruments
router.get("/", getInstruments);

// GET instrument by ID
router.get("/:id", getInstrumentById);

// POST create instrument
router.post("/", createInstrument);

// PUT update instrument
router.put("/:id", updateInstrument);

// DELETE instrument
router.delete("/:id", deleteInstrument);

module.exports = router;