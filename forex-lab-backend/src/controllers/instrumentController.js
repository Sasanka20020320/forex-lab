const pool = require("../config/db");

// GET all instrument
const getInstruments = async (req, res) => {
    try {
        const [instruments] = await pool.query(
            "SELECT * FROM instruments ORDER BY instrument_id"
        );

        res.status(200).json({
            success: true,
            count: instruments.length,
            data: instruments
        });
    } catch (error) {
        console.error("Error fetching indtruments:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve instruments"
        });
    }
};

// GET a instrument by ID
const getInstrumentById = async (req, res) => {
    const id = Number(req.params.id);

    // Validate instrument ID
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid instrument ID"
        });
    }

    try {
        const [instruments] = await pool.query(
            "SELECT * FROM instruments WHERE instrument_id = ?", [id]
        );

        // Check whether the instrument exists
        if (instruments.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Instrument not found"
            });
        }

        res.status(200).json({
            success: true,
            data: instruments[0]
        });
    } catch (error) {
        console.error("Error fetching instrument:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve instrument"
        });
    }
};

// Create instrument
const createInstrument = async (req, res) => {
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
        symbol,
        instrument_name, 
        asset_type,
        base_currency,
        quote_currency
    } = req.body;

    // Validate required fields
    if (
        typeof symbol !== "string" || !symbol.trim() ||
        typeof instrument_name !== "string" || !instrument_name.trim() ||
        typeof asset_type !== "string" || !asset_type.trim() ||
        typeof base_currency !== "string" || !base_currency.trim() ||
        typeof quote_currency !== "string" || !quote_currency.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "All instrument fields are required"
        });
    }

    // Normalize input
    const normalizedSymbol = symbol.trim().toUpperCase();
    const normalizedName = instrument_name.trim();
    const normalizedAssetType = asset_type.trim();
    const normalizedBase = base_currency.trim().toUpperCase();
    const normalizedQuote = quote_currency.trim().toUpperCase();

    // Validate field lengths
    if (
        normalizedSymbol.length > 20 ||
        normalizedName.length > 100 ||
        normalizedAssetType.length > 30 ||
        normalizedBase.length > 10 ||
        normalizedQuote.length > 10
    ) {
        return res.status(400).json({
            success: false,
            message: "One or more fields exceed the maximum allowed length"
        });
    }

    try {
        // Check whether the symbol already exists
        const [existing] = await pool.query(
            "SELECT instrument_id FROM instruments WHERE symbol = ?", [normalizedSymbol]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "An instrument with this symbol already exists"
            });
        }

        // Insert the new instrument
        const [result] = await pool.query(
            `INSERT INTO instruments
                (symbol, instrument_name, asset_type, base_currency, quote_currency)
            VALUES (?, ?, ?, ?, ?)`,
            [
                normalizedSymbol,
                normalizedName,
                normalizedAssetType,
                normalizedBase,
                normalizedQuote
            ]
        );

        res.status(201).json({
            success: true,
            message: "Instrument created successfully",
            data: {
                instrument_id: result.insertId,
                symbol: normalizedSymbol,
                instrument_name: normalizedName,
                asset_type: normalizedAssetType,
                base_currency: normalizedBase,
                quote_currency: normalizedQuote
            }
        });
    } catch (error) {
        console.error("Error creating instrument:", error.message);

        // Handle duplicate symbols, including concurrent requests
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "An instrument with this symbol already exists"
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to create instrument"
        });
    }
};

// Update instrument
const updateInstrument = async (req, res) => {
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

    const {
        symbol,
        instrument_name,
        asset_type,
        base_currency,
        quote_currency
    } = req.body;

    // Validate instrument ID
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid instrument ID"
        });
    }

    // Validate required fields
    if (
        typeof symbol !== "string" || !symbol.trim() ||
        typeof instrument_name !== "string" || !instrument_name.trim() ||
        typeof asset_type !== "string" || !asset_type.trim() ||
        typeof base_currency !== "string" || !base_currency.trim() ||
        typeof quote_currency !== "string" || !quote_currency.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "All instrument fields are required"
        });
    }

    // Normalized input
    const normalizedSymbol = symbol.trim().toUpperCase();
    const normalizedName = instrument_name.trim();
    const normalizedAssetType = asset_type.trim();
    const normalizedBase = base_currency.trim().toUpperCase();
    const normalizedQuote = quote_currency.trim().toUpperCase();

    // Validate field lengths
    if (
        normalizedSymbol.length > 20 ||
        normalizedName.length > 100 ||
        normalizedAssetType.length > 30 ||
        normalizedBase.length > 10 ||
        normalizedQuote.length > 10
    ) {
        return res.status(400).json({
            success: false,
            message: "One or more fields exceed the maximum allowed length"
        });
    }

    try {
        // Check whether the instrument exists
        const [instruments] = await pool.query(
            "SELECT instrument_id FROM instruments WHERE instrument_id = ?", [id]
        );

        if (instruments.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Instrument not found"
            });
        }

        // Check whether another instrument uses this symbol
        const [existing] = await pool.query(
            `SELECT instrument_id FROM instruments
            WHERE symbol = ? AND instrument_id != ?`,
            [normalizedSymbol, id]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Another instrument already uses this symbol"
            });
        }

        // Update the instrument
        await pool.query(
            `UPDATE instruments
            SET symbol = ?,
                instrument_name = ?,
                asset_type = ?,
                base_currency = ?,
                quote_currency = ?
            WHERE instrument_id = ?`,
            [
                normalizedSymbol,
                normalizedName,
                normalizedAssetType,
                normalizedBase,
                normalizedQuote,
                id
            ]
        );

        res.status(200).json({
            success: true,
            message: "Instrument updated successfully",
            data: {
                instrument_id: id,
                symbol: normalizedSymbol,
                instrument_name: normalizedName,
                asset_type: normalizedAssetType,
                base_currency: normalizedBase,
                quote_currency: normalizedQuote
            }
        });
    } catch (error) {
        console.error("Error updaing instrument:", error.message);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "Another instrument already uses this symbol"
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to update instrument"
        });
    }
};

// Delete instrument
const deleteInstrument = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false, 
            message: "Invalid instrument ID" 
        });
    }

    try {
        // Check whether the instrument exists
        const [instruments] = await pool.query(
            "SELECT instrument_id FROM instruments WHERE instrument_id = ?", [id]
        );

        if (instruments.length === 0) {
            return res.status(404).json({ 
                success: false,
                message: "Instrument not found" 
            });
        }

        // Delete the instrument
        await pool.query(
            "DELETE FROM instruments WHERE instrument_id = ?", [id]
        );

        res.status(200).json({
            success: true,
            message: "Instrument deleted successfully",
            data: {
                instrument_id: id
            }
        });
    } catch (error) {
        console.error("Error deleting instrument:", error.message);

        // Handle foreign key constraint errors
        if (
            error.code === "ER_ROW_IS_REFERENCED_2" ||
            error.code === "ER_NO_REFERENCED_ROW_2"
        ) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete this instrument because it is referenced by existing records"
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to delete instrument"
        });
    }
};

module.exports = {
    getInstruments,
    getInstrumentById,
    createInstrument,
    updateInstrument,
    deleteInstrument
};