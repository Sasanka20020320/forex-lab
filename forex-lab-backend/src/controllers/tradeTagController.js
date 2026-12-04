const pool = require("../config/db");

// Get trade tags
const getTradeTags = async (req, res) => {
    try {
        const { tradeId } = req.params;

        if (!Number.isInteger(Number(tradeId)) || Number(tradeId) <= 0) {
            return res.status(400).json({
                success: false,
                message: "invalid trade ID"
            });
        }

        const [trade] = await pool.execute(
            "SELECT trade_id FROM trades WHERE trade_id = ?",
            [tradeId]
        );

        if (trade.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Trade not found"
            });
        }

        const [tags] = await pool.execute(
            `SELECT t.tag_id, t.tag_name
            FROM trade_tags tt
            JOIN tags t ON tt.tag_id = t.tag_id
            WHERE tt.trade_id = ?
            ORDER BY t.tag_name ASC`,
            [tradeId]
        );

        return res.status(200).json({
            success: true,
            count: tags.length,
            data: tags
        });
    } catch (error) {
        console.error("Get trade tags error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while retrieving trade tags"
        });
    }
};

// Assign a tag to a trade
const assignTagToTrade = async (req, res) => {
    try {
        // Validate request body
        if (
            !req.body ||
            typeof req.body !== "object" ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                success: false,
                message: "Request body must be a valid object"
            });
        }

        const { trade_id, tag_id } = req.body;

        // Validate IDs
        if (
            !Number.isInteger(Number(trade_id)) || Number(trade_id) <= 0 ||
            !Number.isInteger(Number(tag_id)) || Number(tag_id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid trade_id and tag_id are required"
            });
        }

        // Check if trade exists
        const [trade] = await pool.execute(
            "SELECT trade_id FROM trades WHERE trade_id = ?",
            [trade_id]
        );

        if (trade.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Trade not found"
            });
        }

        // Check if tag exists
        const [tag] = await pool.execute(
            "SELECT tag_id FROM tags WHERE tag_id = ?",
            [tag_id]
        );

        if (tag.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Tag not found"
            });
        }

        // Check for duplicate assignment
        const [existing] = await pool.execute(
            `SELECT trade_id FROM trade_tags
            WHERE trade_id = ? AND tag_id = ?`,
            [trade_id, tag_id]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Tag is already assigned to this trade"
            });
        }

        // Assign tag
        await pool.execute(
            "INSERT INTO trade_tags (trade_id, tag_id) VALUES (?, ?)",
            [trade_id, tag_id]
        );

        return res.status(201).json({
            success: true,
            message: "Tag assigned to trade successfully"
        });
    } catch (error) {
        console.error("Assign tag to trade error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while assigninng tag"
        });
    }
};

// Remove a tag from a trade
const removeTagFromTrade = async (req, res) => {
    try {
        const { tradeId, tagId } = req.params;

        // Validate IDs
        if (
            !Number.isInteger(Number(tradeId)) || Number(tradeId) <= 0 ||
            !Number.isInteger(Number(tagId)) || Number(tagId) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid trade ID and tag ID are required"
            });
        }

        // Check whether assignment exists
        const [existing] = await pool.execute(
            `SELECT trade_id FROM trade_tags
            WHERE trade_id = ? AND tag_id = ?`,
            [tradeId, tagId]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Tag assignment not found for this trade"
            });
        }

        // Remove assignment
        await pool.execute(
            `DELETE FROM trade_tags
            WHERE trade_id = ? AND tag_id = ?`,
            [tradeId, tagId]
        );

        return res.status(200).json({
            success: true,
            message: "Tag removed from trade successfully"
        });
    } catch (error) {
        console.error("Remove tag from trade error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while removing tag from trade"
        });
    }
};

module.exports = {
    getTradeTags,
    assignTagToTrade,
    removeTagFromTrade
};