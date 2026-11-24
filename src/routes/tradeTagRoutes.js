const express = require("express");
const router = express.Router();

const {
    getTradeTags,
    assignTagToTrade,
    removeTagFromTrade
} = require("../controllers/tradeTagController");

// Get tags assigned to a trade
router.get("/trade/:tradeId", getTradeTags);

// Assign a tag to a trade
router.post("/", assignTagToTrade);

// Remove a tag from a trade
router.delete("/:tradeId/:tagId", removeTagFromTrade);

module.exports = router;