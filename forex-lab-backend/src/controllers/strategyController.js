const pool = require("../config/db");

// GET all strategies
const getStrategies = async (req, res) => {
    try {
        const [strategies] = await pool.query(
            "SELECT * FROM strategies ORDER BY strategy_id"
        );

        res.status(200).json({
            success: true,
            count: strategies.length,
            data: strategies
        });
    } catch (error) {
        console.error("Error fetching strategies:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve strategies"
        });
    }
};

// GET strategy by ID
const getStrategyById = async (req, res) => {
    const id = Number(req.params.id);

    // Validate strategy ID
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid strategy ID"
        });
    }

    try {
        const [strategies] = await pool.query(
            "SELECT * FROM strategies WHERE strategy_id = ?", [id]
        );

        // Check whether the strategy exists
        if (strategies.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Strategy not found"
            });
        }

        res.status(200).json({
            success: true,
            data: strategies[0]
        });
    } catch (error) {
        console.error("Error fetching strategy:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve strategy"
        });
    }
};

// POST create a strategy
const createStrategy = async (req, res) => {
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

    const { user_id, strategy_name, description } = req.body;

    // Validate required fields
    if (user_id === undefined || typeof strategy_name !== "string" || !strategy_name.trim()) {
        return res.status(400).json({
            success: false,
            message: "User ID and strategy name are required"
        });
    }

    // Validate user ID
    const userId = Number(user_id);
    
    if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({
            success: false,
            message: "User ID must be a positive integer"
        });
    }

    // Validate strategy name
    const trimmedName = strategy_name.trim();

    if (trimmedName.length > 100) {
        return res.status(400).json({
            success: false,
            message: "Strategy name must not exceed 100 characters"
        });
    }

    // Validate description
    if (
        description !== undefined &&
        description !== null &&
        typeof description !== "string"
    ) {
        return res.status(400).json({
            success: false,
            message: "Description must be a string"
        });
    }

    try {
        // Check whether the user exists
        const [users] = await pool.query(
            "SELECT user_id FROM users WHERE user_id = ?", [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Insert the strategy
        const [result] = await pool.query(
            `INSERT INTO strategies (user_id, strategy_name, description)
            VALUES (?, ?, ?)`,
            [
                userId,
                trimmedName,
                description?.trim() || null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Strategy created successfully",
            data: {
                strategy_id: result.insertId,
                user_id: userId,
                strategy_name: trimmedName,
                description: description?.trim() || null
            }
        });
    } catch (error) {
        console.error("Error creating strategy:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to create strategy"
        });
    }
};

// PUT update a strategy
const updateStrategy = async (req, res) => {
    const id = Number(req.params.id);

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
    
    const { user_id, strategy_name, description } = req.body;

    // Validate strategy ID
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid strategy ID"
        });
    }

    // Validate required fields
    if (
        user_id === undefined ||
        !strategy_name ||
        typeof strategy_name !== "string" ||
        !strategy_name.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "User ID and strategy name are required"
        });
    }

    // Validate user ID
    const userId = Number(user_id);

    if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({
            success: false,
            message: "User ID must be a positive integer"
        });
    }

    // Validate strategy name
    const trimmedName = strategy_name.trim();

    if (trimmedName.length > 100) {
        return res.status(400).json({
            success: false,
            message: "Strategy name must not exceed 100 characters"
        });
    }

    // Validate description
    if (
        description !== undefined &&
        description !== null &&
        typeof description !== "string"
    ) {
        return res.status(400).json({
            success: false,
            message: "Description must be a string"
        });
    }

    const trimmedDescription = description?.trim() || null;

    try {
        // Check whether the strategy exists
        const [strategies] = await pool.query(
            "SELECT strategy_id FROM strategies WHERE strategy_id = ?", [id]
        );

        if (strategies.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Strategy not found"
            });
        }

        // Check whether the user exists
        const [users] = await pool.query(
            "SELECT user_id FROM users WHERE user_id = ?", [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Update the strategy
        await pool.query(
            `UPDATE strategies
            SET user_id = ?, strategy_name = ?, description = ?
            WHERE strategy_id = ?`,
            [userId, trimmedName, trimmedDescription, id]
        );

        res.status(200).json({
            success: true,
            message: "Strategy updated successfully",
            data: {
                strategy_id: id,
                user_id: userId,
                strategy_name: trimmedName,
                description: trimmedDescription
            }
        });
    } catch (error) {
        console.error("Error updating strategy:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to update strategy"
        });
    }
};

// DELETE a strategy
const deleteStrategy = async (req, res) => {
    const id = Number(req.params.id);

    // Validate strategy ID
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid strategy ID"
        });
    }

    try {
        // Check whether the strategy exists
        const [strategies] = await pool.query(
            "SELECT strategy_id FROM strategies WHERE strategy_id = ?", [id]
        );

        if (strategies.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Strategy not found"
            });
        }

        // Delete the strategy
        await pool.query(
            "DELETE FROM strategies WHERE strategy_id = ?", [id]
        );

        res.status(200).json({
            success: true,
            message: "Strategy deleted successfully",
            data: {
                strategy_id: id
            }
        });
    } catch (error) {
        console.error("Error deleting strategy:", error.message);

        // Handle foreign key constraint errors
        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                success: false,
                message: "Cannot delete this strategy because it is referenced by existing trades"
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to delete strategy"
        });
    }
};

module.exports = {
    getStrategies,
    getStrategyById,
    createStrategy,
    updateStrategy,
    deleteStrategy
};