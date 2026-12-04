const pool = require("../config/db");

// Validate the time
// const isValidTime = (timeString) => {
//     if (typeof timeString !== "string") {
//         return false;
//     }

//     const regex = /^\d{2}:\d{2}:\d{2}$/;

//     if (!regex.test(timeString)) {
//         return false;
//     }

//     // Split componenets into integers
//     const parts = timeString.split(':');
//     const hours = parseInt(parts[0], 10);
//     const minutes = parseInt(parts[1], 10);
//     const seconds = parseInt(parts[2], 10);

//     // Validate time ranges
//     if (hours < 0 || hours > 23) return false;
//     if (minutes < 0 || minutes > 59) return false;
//     if (seconds < 0 || seconds > 59) return false;

//     return true;
// };

// Validate time in HH:MM:SS format
const isValidTime = (timeString) => {
    if (typeof timeString !== "string") {
        return false;
    }

    const time = timeString.trim();

    const regex = /^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/;

    return regex.test(time);
};

// Get all trading sessions
const getTradingSessions = async (req, res) => {
    try {
        const [tradingSessions] = await pool.query(
            "SELECT * FROM trading_sessions ORDER BY session_id"
        );

        res.status(200).json({
            success: true,
            count: tradingSessions.length,
            data: tradingSessions
        });
    } catch (error) {
        console.error("Error fetching trading sessions:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve trading sessions"
        });
    }
};

// GET trading session by ID
const getTradingSessionById = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid trading session id"
        });
    }

    try {
        // Query for the matching session_id
        const [tradingSessions] = await pool.query(
            "SELECT * FROM trading_sessions WHERE session_id = ?", [id]
        );

        if (tradingSessions.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Trading session not found"
            });
        }

        res.status(200).json({
            success: true,
            data: tradingSessions[0]
        });
    } catch (error) {
        console.error("Error fetching trading session:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve trading session"
        });
    }
};

// POST create trading session
const createTradingSession = async (req, res) => {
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

    const {
        session_name,
        start_time,
        end_time
    } = req.body;

    // Normalize the time
    const normalizedStartTime =
        typeof start_time === "string" && /^\d{2}:\d{2}$/.test(start_time.trim())
            ? `${start_time.trim()}:00`
            : start_time;

    const normalizedEndTime =
        typeof end_time === "string" && /^\d{2}:\d{2}$/.test(end_time.trim())
            ? `${end_time.trim()}:00`
            : end_time;

    // Required fields validation
    if (typeof session_name !== 'string' || !session_name.trim() ||
        typeof start_time !== 'string' || !start_time.trim() ||
        typeof end_time !== 'string' || !end_time.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "All session fields are required"
        });
    }

    // Session name validation
    const cleanSessionName = session_name.trim();
    if (cleanSessionName.length > 50) {
        return res.status(400).json({
            success: false,
            message: "Session name cannot exceed 50 characters"
        });
    }

    // Session time validation
    if (!isValidTime(normalizedStartTime) || !isValidTime(normalizedEndTime)) {
        return res.status(400).json({
            success: false,
            message: "Start time and end time must use valid HH:MM:SS format"
        });
    }

    const cleanStartTime = normalizedStartTime.trim();
    const cleanEndTime = normalizedEndTime.trim();

    try {
        // Check whether the session already exists
        const [exists] = await pool.query(
            "SELECT session_id FROM trading_sessions WHERE session_name = ?", [cleanSessionName]
        );

        if (exists.length > 0) {
            return res.status(409).json({
                success: false,
                message: "A session with this session name already exists"
            });
        }

        const [result] = await pool.query(
            `INSERT INTO trading_sessions
                (session_name, start_time, end_time)
            VALUES (?, ?, ?)`,
            [
                cleanSessionName,
                cleanStartTime,
                cleanEndTime
            ]
        );

        res.status(201).json({
            success: true,
            message: "Session created successfully",
            data: {
                session_id: result.insertId,
                session_name: cleanSessionName,
                start_time: cleanStartTime,
                end_time: cleanEndTime
            }
        });
    } catch (error) {
        console.error("Error creating the session:", error.message);

        // Handle duplicate session_names, including concurrent requests
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "A session with this session_name already exists"
            });
        }
        
        res.status(500).json({
            success: false,
            message: "Failed to create session"
        });
    }
};

// PUT update trading session
const updateTradingSession = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid session id"
        });
    }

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

    const {
        session_name,
        start_time,
        end_time
    } = req.body;

    // Normalize the time
    const normalizedStartTime =
        typeof start_time === "string" && /^\d{2}:\d{2}$/.test(start_time.trim())
            ? `${start_time.trim()}:00`
            : start_time;

    const normalizedEndTime =
        typeof end_time === "string" && /^\d{2}:\d{2}$/.test(end_time.trim())
            ? `${end_time.trim()}:00`
            : end_time;

    // Required fields validation
    if (typeof session_name !== 'string' || !session_name.trim() ||
        typeof start_time !== 'string' || !start_time.trim() ||
        typeof end_time !== 'string' || !end_time.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "All session fields are required"
        });
    }

    // Session name validation
    const cleanSessionName = session_name.trim();

    if (cleanSessionName.length > 50) {
        return res.status(400).json({
            success: false,
            message: "Session name cannot exceed 50 characters"
        });
    }

    // Time validation
    if (!isValidTime(normalizedStartTime) || !isValidTime(normalizedEndTime)) {
        return res.status(400).json({
            success: false,
            message: "Start time and end time must use valid HH:MM:SS format"
        });
    }

    const cleanStartTime = normalizedStartTime.trim();
    const cleanEndTime = normalizedEndTime.trim();

    try {
        // FInd the trading session
        const [tradingSessions] = await pool.query(
            "SELECT session_id FROM trading_sessions WHERE session_id = ?", [id]
        );

        if (tradingSessions.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Session not found"
            });
        }

        // Check whether another session has the same session_name
        const [duplicate] = await pool.query(
            `SELECT session_id FROM trading_sessions 
            WHERE session_name = ? AND session_id != ?`, [cleanSessionName, id]
        );

        if (duplicate.length > 0) {
            return res.status(409).json({
                success: false,
                message: "A session with the same session name already exists"
            });
        }

        // Update the session
        await pool.query(
            `UPDATE trading_sessions
            SET session_name = ?,
                start_time = ?,
                end_time = ?
            WHERE session_id = ?`,
            [
                cleanSessionName,
                cleanStartTime,
                cleanEndTime,
                id
            ]
        );

        res.status(200).json({
            success: true,
            message: "Trading session updated successfully",
            data: {
                session_id: id,
                session_name: cleanSessionName,
                start_time: cleanStartTime,
                end_time: cleanEndTime
            }
        });
    } catch (error) {
        console.error("Error updating the trading session", error.message);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "A session with the same session name already exists"
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to update trading session"
        });
    }
};

// DELETE trading session
const deleteTradingSession = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid trading session ID"
        });
    }

    try {
        // Find the trading session
        const [tradingSessions] = await pool.query(
            "SELECT session_id FROM trading_sessions WHERE session_id = ?", [id]
        );

        if (tradingSessions.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Session not found"
            });
        }

        // Delete the session
        await pool.query(
            "DELETE FROM trading_sessions WHERE session_id = ?", [id]
        );

        res.status(200).json({
            success: true,
            message: "Trading session deleted successfully",
            data: {
                session_id: id
            }
        });
    } catch (error) {
        console.error("Error deleting session", error.message);

        // Handle foreign key constraint errors
        if (
            error.code === "ER_ROW_IS_REFERENCED_2" ||
            error.code === "ER_NO_REFERENCED_ROW_2"
        ) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete this trading session because it is referenced by existing records"
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to delete session"
        });
    }
}

module.exports = {
    getTradingSessions,
    getTradingSessionById,
    createTradingSession,
    updateTradingSession,
    deleteTradingSession
};