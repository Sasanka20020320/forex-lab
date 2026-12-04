const pool = require("../config/db");

// GET all trade journal notes
const getTradeNotes = async (req, res) => {
    try {
        const [notes] = await pool.query(
            `SELECT
                tn.note_id,
                tn.trade_id,
                tn.title,
                tn.note_description,
                tn.created_at,
                t.trade_type,
                t.status,
                i.symbol,
                t.profit_loss
            FROM trade_notes tn
            JOIN trades t ON tn.trade_id = t.trade_id
            JOIN instruments i ON t.instrument_id = i.instrument_id
            ORDER BY tn.created_at DESC`
        );

        res.status(200).json({
            success: true,
            count: notes.length,
            data: notes
        });
    } catch (error) {
        console.error("Error fetching trade notes:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve trade notes"
        });
    }
};

// Get a single trade jouranl note by ID
const getTradeNoteById = async (req, res) => {
    const id = Number(req.params.id);

    // Validate note ID
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid note ID"
        });
    }

    try {
        const [notes] = await pool.query(
            `SELECT
                tn.note_id,
                tn.trade_id,
                tn.title,
                tn.note_description,
                tn.created_at,
                t.trade_type,
                t.status,
                t.open_time,
                i.symbol
            FROM trade_notes tn
            JOIN trades t ON tn.trade_id = t.trade_id
            JOIN instruments i ON t.instrument_id = i.instrument_id
            WHERE tn.note_id = ?`,
            [id]
        );

        if (notes.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Trade note not found"
            });
        }

        res.status(200).json({
            success: true,
            data: notes[0]
        });
    } catch (error) {
        console.error("Error fetching trade note:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve trade note"
        });
    }
};

// Create a trade journal note
const createTradeNote = async (req, res) => {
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
    
    const { trade_id, title, note_description } = req.body;

    // Validate trade ID
    if (!Number.isInteger(trade_id) || trade_id <= 0) {
        return res.status(400).json({
            success: false,
            message: "A valid trade ID is required"
        });
    }

    // Validate title
    if (
        typeof title !== "string" ||
        title.trim().length === 0 ||
        title.trim().length > 100
    ) {
        return res.status(400).json({
            success: false,
            message: "Title is required and must not exceed 100 characters"
        });
    }

    // Validate note description
    if (
        note_description !== undefined &&
        note_description !== null &&
        typeof note_description !== "string"
    ) {
        return res.status(400).json({
            success: false,
            message: "Note description must be a string"
        });
    }

    try {
        // Check whether the trade exists
        const [trades] = await pool.query(
            "SELECT trade_id FROM trades WHERE trade_id = ?",
            [trade_id]
        );

        if (trades.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Trade not found"
            });
        }

        // Insert the journal note
        const [result] = await pool.execute(
            `INSERT INTO trade_notes
            (trade_id, title, note_description)
            VALUES (?, ?, ?)`,
            [
                trade_id,
                title.trim(),
                note_description?.trim() || null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Trade note created successfully",
            data: {
                note_id: result.insertId,
                trade_id,
                title: title.trim(),
                note_description: note_description?.trim() || null
            }
        });
    } catch (error) {
        console.error("Error creating trade not:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to create trade note"
        });
    }
};

// Update a trade journal note
const updateTradeNote = async (req, res) => {
    const id = Number(req.params.id);
    const { title, note_description } = req.body;

    // Validate note ID
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid note ID"
        });
    }

    // Validate request body
    if (
        !req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body) ||
        Object.keys(req.body).length === 0
    ) {
        return res.status(400).json({
            success: false,
            message: "Request body cannot be empty"
        });
    }

    // Reject unsupported fields
    const allowedFields = ["title", "note_description"];

    const invalidFields = Object.keys(req.body).filter(
        field => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
        return res.status(400).json({
            success: false,
            message: "Unsupported fields in request body",
            fields: invalidFields
        });
    }

    try {
        // Check whether the note exists
        const [notes] = await pool.query(
            "SELECT * FROM trade_notes WHERE note_id = ?",
            [id]
        );

        if (notes.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Trade note not found"
            });
        }

        const existingNote = notes[0];

        // Validate title if provided
        if (title !== undefined) {
            if (
                typeof title !== "string" ||
                title.trim().length === 0 ||
                title.trim().length > 100
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Title must not be empty or exceed 100 characters"
                });
            }
        }

        // Validate description if provided
        if (
            note_description !== undefined &&
            note_description !== null &&
            typeof note_description !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Note description must be a string"
            });
        }

        const updatedTitle = 
            title !== undefined ? title.trim() : existingNote.title;
        
        const updatedDescription = 
            note_description !== undefined
                ? (note_description?.trim() || null)
                : existingNote.note_description;

        // Update the journal note
        await pool.execute(
            `UPDATE trade_notes
            SET title = ?, note_description = ?
            WHERE note_id = ?`,
            [updatedTitle, updatedDescription, id]
        );

        res.status(200).json({
            success: true,
            message: "Trade note updated successfully",
            data: {
                note_id: id,
                trade_id: existingNote.trade_id,
                title: updatedTitle,
                note_description: updatedDescription
            }
        });
    } catch (error) {
        console.error("Error updating trade note:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to update trade note"
        });
    }
};

// Delete a trade journal note
const deleteTradeNote = async (req, res) => {
    const id = Number(req.params.id);

    // Validate note ID
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid note ID"
        });
    }

    try {
        // Check whether the note exists
        const [notes] = await pool.query(
            "SELECT note_id FROM trade_notes WHERE note_id = ?",
            [id]
        );

        if (notes.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Trade note not found"
            });
        }

        // Delete the note
        await pool.execute(
            "DELETE FROM trade_notes WHERE note_id = ?",
            [id]
        );

        res.status(200).json({
            success: true,
            message: "Trade note deleted successfully"
        });
    } catch (error) {
        console.error("Error deleting trade note:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to delete trade note"
        });
    }
};

module.exports = {
    getTradeNotes,
    getTradeNoteById,
    createTradeNote,
    updateTradeNote,
    deleteTradeNote
};