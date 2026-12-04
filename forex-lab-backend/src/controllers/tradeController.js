const pool = require("../config/db");

// Validate time
function isValidDateTime(dateTimeStr) {
    // Structural match
    const regex = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;
    if (!regex.test(dateTimeStr)) return false;

    // Extract units as numbers
    const [datePart, timePart] = dateTimeStr.split(' ');
    const [year, month, day] = datePart.split('-').map(Number);
    const [hours, minutes, seconds] = timePart.split(':').map(Number);

    // Quick range validation
    if (year < 1000 || year > 9999 || month < 1 || month > 12 || day < 1 || day > 31) return false;
    if (hours > 23 || minutes > 59 || seconds > 59) return false;

    // Structural calendar validation
    const date = new Date(year, month - 1, day, hours, minutes, seconds);

    return (
        date.getFullYear() === year &&
        date.getMonth() === month -1 &&
        date.getDate() === day &&
        date.getHours() === hours &&
        date.getMinutes() === minutes &&
        date.getSeconds() === seconds
    );
}

// GET all trades
const getTrades = async (req, res) => {
    try {
        const [trades] = await pool.query(
            `SELECT 
                t.trade_id,
                t.account_id,
                t.strategy_id,
                t.instrument_id,
                t.session_id,
                t.position_size,
                t.stop_loss,
                t.take_profit,
                t.close_reason,
                a.account_name,
                s.strategy_name,
                i.symbol,
                ts.session_name,
                t.trade_type,
                t.entry_price,
                t.exit_price,
                t.status,
                t.profit_loss,
                t.open_time,
                t.close_time
            FROM trades t
            JOIN trading_accounts a ON t.account_id = a.account_id
            JOIN strategies s ON t.strategy_id = s.strategy_id
            JOIN instruments i ON t.instrument_id = i.instrument_id
            JOIN trading_sessions ts ON t.session_id = ts.session_id
            ORDER BY t.open_time DESC`
        );

        res.status(200).json({
            success: true,
            count: trades.length,
            data: trades
        });
    } catch (error) {
        console.error("Error fetching trades:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve trades"
        });
    }
};

// GET trade by ID
const getTradeById = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid trade ID"
        });
    }

    try {
        const [trades] = await pool.query(
            `SELECT 
                t.*,
                a.account_name,
                s.strategy_name,
                i.symbol,
                ts.session_name
            FROM trades t
            JOIN trading_accounts a ON t.account_id = a.account_id
            JOIN strategies s ON t.strategy_id = s.strategy_id
            JOIN instruments i ON t.instrument_id = i.instrument_id
            JOIN trading_sessions ts ON t.session_id = ts.session_id
            WHERE t.trade_id = ?`, [id]
        );

        if (trades.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Trade not found"
            });
        }

        res.status(200).json({
            success: true,
            data: trades[0]
        });
    } catch (error) {
        console.error("Error fetching the trade", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve the trade"
        });
    }
};

// POST create a trade
const createTrade = async (req, res) => {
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
        account_id,
        strategy_id,
        instrument_id,
        session_id,
        trade_type,
        status,
        open_time,
        entry_price,
        position_size,
        close_time,
        exit_price,
        profit_loss,
        stop_loss,
        take_profit,
        close_reason
    } = req.body;

    if (!account_id || !strategy_id || !instrument_id || !session_id ||
        typeof trade_type !== 'string' || !trade_type ||
        typeof status !== 'string' || !status ||
        typeof open_time !== 'string' || !open_time || 
        entry_price === undefined || entry_price === null || 
        position_size === undefined || position_size === null
    ) {
        return res.status(400).json({
            success: false,
            message: "All fields are required"
        });
    }
    
    // Account ID validation
    if (!Number.isInteger(account_id) || account_id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid account ID"
        });
    }

    // Strategy ID validation
    if (!Number.isInteger(strategy_id) || strategy_id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid strategy ID"
        });
    }

    // Instrument ID validation
    if (!Number.isInteger(instrument_id) || instrument_id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid instrument ID"
        });
    }

    // Session ID validation
    if (!Number.isInteger(session_id) || session_id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid session ID"
        });
    }

    // Trade type validation
    const cleanTradeType = trade_type.trim().toUpperCase();
    const validTypes = [ 'BUY', 'SELL' ];

    if (!validTypes.includes(cleanTradeType)) {
        return res.status(400).json({
            success: false,
            message: `Invalid trade type, must be one ${validTypes.join(', ')}`
        });
    }

    // Status validation
    const cleanStatus = status.trim().toUpperCase();
    const validStatuses = [ 'OPEN', 'CLOSED' ];

    if (!validStatuses.includes(cleanStatus)) {
        return res.status(400).json({
            success: false,
            message: `Invalid status, must be one of ${validStatuses.join(', ')}`
        });
    }

    // Open time validation
    if (!isValidDateTime(open_time)) {
        return res.status(400).json({
            success: false,
            message: "Invalid open time format, must be in YYYY-MM-DD HH:MM:SS"
        });
    }

    // Entry price validation
    if (!Number.isFinite(entry_price) || entry_price <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid entry price"
        });
    }

    // Position size validation
    if (!Number.isFinite(position_size) || position_size <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid position size"
        });
    }

    // Closing time validation
    if (cleanStatus === "CLOSED" && (close_time === undefined || close_time === null || close_time === "")) {
        return res.status(400).json({
            success: false,
            message: "Close time is required for closed trades"
        });
    }

    if (cleanStatus === "CLOSED" && !isValidDateTime(close_time)) {
        return res.status(400).json({
            success: false,
            message: "Invalid close time format, must be in YYYY-MM-DD HH:MM:SS"
        });
    }

    // Exit price validation
    if (cleanStatus === "CLOSED" && (exit_price === undefined || exit_price === null || exit_price === "")) {
        return res.status(400).json({
            success: false,
            message: "Exit price is required for closed trades"
        });
    }

    if (cleanStatus === "CLOSED" && (!Number.isFinite(exit_price) || exit_price <= 0)) {
        return res.status(400).json({
            success: false,
            message: "Invalid exit price"
        });
    }

    // Profit_loss validation
    if (cleanStatus === "CLOSED" && (profit_loss === undefined || profit_loss === null || profit_loss === "")) {
        return res.status(400).json({
            success: false,
            message: "Profit/loss is required for closed trades"
        });
    }

    if (cleanStatus === "CLOSED" && !Number.isFinite(profit_loss)) {
        return res.status(400).json({
            success: false,
            message: "Invalid profit/loss"
        });
    }

    // Open time and closing time validation
    if (cleanStatus === "CLOSED" && new Date(open_time.replace(" ", "T")) > new Date(close_time.replace(" ", "T"))) {
        return res.status(400).json({
            success: false,
            message: "Close time cannot be earlier than open time"
        });
    }

    // Open trade validation
    if (cleanStatus === "OPEN" &&
        (
            (close_time !== undefined && close_time !== null && close_time !== "") ||
            (exit_price !== undefined && exit_price !== null && exit_price !== "") ||
            (profit_loss !== undefined && profit_loss !== null && profit_loss !== "")
        )
    ) {
        return res.status(400).json({
            success: false,
            message: "Open trades cannot have closing details"
        });
    }

    // Stop Loss validation
    if (stop_loss !== undefined && stop_loss !== null &&
        (!Number.isFinite(stop_loss) || stop_loss <= 0)
    ) {
        return res.status(400).json({
            success: false,
            message: "Stop loss must be a positive number"
        });
    }

    if (stop_loss !== undefined && stop_loss !== null &&
        (
            (cleanTradeType === 'BUY' && stop_loss >= entry_price) ||
            (cleanTradeType === 'SELL' && stop_loss <= entry_price)
        )
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid stop loss level"
        });
    }

    // Take Profit validation
    if (take_profit !== undefined && take_profit !== null &&
        (!Number.isFinite(take_profit) || take_profit <= 0)
    ) {
        return res.status(400).json({
            success: false,
            message: "Take profit must be a positive number"
        });
    }

    if (take_profit !== undefined && take_profit !== null &&
        (
            (cleanTradeType === 'BUY' && take_profit <= entry_price) ||
            (cleanTradeType === 'SELL' && take_profit >= entry_price)
        )
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid take profit level"
        });
    }

    if (
        stop_loss !== undefined && stop_loss !== null && 
        take_profit !== undefined && take_profit !== null && 
        stop_loss === take_profit
    ) {
        return res.status(400).json({
            success: false,
            message: "Stop loss and take profit cannot be equal"
        });
    }

    // Close reason validation
    const validCloseReasons = [ 'TAKE_PROFIT', 'STOP_LOSS', 'MANUAL', 'OTHER' ];
    const cleanCloseReason = typeof close_reason === "string" ? close_reason.trim().toUpperCase() : "";

    if (cleanStatus === "OPEN" && 
        (close_reason !== undefined && close_reason !== null && close_reason !== "")
    ) {
        return res.status(400).json({
            success: false,
            message: "Open trade cannot have a close reason"
        });
    }

    if (cleanStatus === "CLOSED" && !cleanCloseReason) {
        return res.status(400).json({
            success: false,
            message: "Close reason must be provided for closed trades"
        });
    }

    if (cleanStatus === "CLOSED" && !validCloseReasons.includes(cleanCloseReason)) {
        return res.status(400).json({
            success: false,
            message: `Invalid close reason, must be one of ${validCloseReasons.join(", ")}`
        });
    }

    try {
        const cleanStopLoss = stop_loss ?? null;
        const cleanTakeProfit = take_profit ?? null;

        const cleanCloseTime = cleanStatus === "CLOSED" ? close_time : null;
        const cleanExitPrice = cleanStatus === "CLOSED" ? exit_price : null;
        const cleanProfitLoss = cleanStatus === "CLOSED" ? profit_loss : null;
        const finalCloseReason = cleanStatus === "CLOSED" ? cleanCloseReason : null;

        const [result] = await pool.execute(
            `INSERT INTO trades
                (account_id,
                strategy_id,
                instrument_id,
                session_id,
                trade_type,
                status,
                open_time,
                entry_price,
                position_size,
                stop_loss,
                take_profit,
                close_time,
                exit_price,
                profit_loss,
                close_reason)
            VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                account_id,
                strategy_id,
                instrument_id,
                session_id,
                cleanTradeType,
                cleanStatus,
                open_time,
                entry_price,
                position_size,
                cleanStopLoss,
                cleanTakeProfit,
                cleanCloseTime,
                cleanExitPrice,
                cleanProfitLoss,
                finalCloseReason
            ]
        );
        
        res.status(201).json({
            success: true,
            message: "Trade created successfully",
            data: {
                trade_id: result.insertId,
                account_id: account_id,
                strategy_id: strategy_id,
                instrument_id: instrument_id,
                session_id: session_id,
                trade_type: cleanTradeType,
                status: cleanStatus,
                open_time: open_time,
                entry_price: entry_price,
                position_size: position_size,
                stop_loss: cleanStopLoss,
                take_profit: cleanTakeProfit,
                close_time: cleanCloseTime,
                exit_price: cleanExitPrice,
                profit_loss: cleanProfitLoss,
                close_reason: finalCloseReason
            }
        });
    } catch (error) {
        console.error("Error creating the trade", error);

        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({
                success: false,
                message: "One or more referenced IDs do not exist"
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to create trade"
        });
    }
};

// PUT update a trade
const updateTrade = async (req, res) => {
    const id = Number(req.params.id);

    // Trade ID validation
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid trade ID"
        });
    }

    const trade = req.body;

    // Reject invalid request bodies
    if (!trade || typeof trade !== "object" || Array.isArray(trade)) {
        return res.status(400).json({
            success: false,
            message: "Request body must be a valid object"
        });
    }

    // Reject empty update requests
    if (Object.keys(trade).length === 0) {
        return res.status(400).json({
            success: false,
            message: "No update data provided"
        });
    }

    // Prevent changing trade ID
    if (Object.hasOwn(trade, "trade_id")) {
        return res.status(400).json({
            success: false,
            message: "Can't overwrite the trade ID"
        });
    }

    // Immutable fields
    const immFields = [ 'account_id', 'strategy_id', 'instrument_id', 'session_id', 'trade_type', 'open_time' ];

    if (immFields.some((field) => Object.hasOwn(trade, field))) {
        return res.status(400).json({
            success: false,
            message: "Can't overwrite immutable fields"
        });
    }

    // Allow update fields
    const allowedFields = [
        'status',
        'entry_price',
        'position_size',
        'stop_loss',
        'take_profit',
        'close_time',
        'exit_price',
        'profit_loss',
        'close_reason'
    ];

    // Reject unsupported fields
    const invalidFields = Object.keys(trade).filter(
        (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
        return res.status(400).json({
            success: false,
            message: `Unsupported fields: ${invalidFields.join(", ")}`
        });
    }

    try {
        // Check whether the trade exists
        const [trades] = await pool.query(
            "SELECT * FROM trades WHERE trade_id = ?",
            [id]
        );

        if (trades.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Trade not found"
            });
        }

        const existingTrade = trades[0];

        const updatedData = { ...existingTrade, ...trade };

        // Normalize trade status
        if (typeof updatedData.status !== "string") {
            return res.status(400).json({
                success: false,
                message: "Status must be a string"
            });
        }

        const cleanStatus = updatedData.status.trim().toUpperCase();

        // Validate the trade status
        const validStatuses = [ 'OPEN', 'CLOSED' ];

        if (!validStatuses.includes(cleanStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status, must be one of OPEN, CLOSED"
            });
        }

        updatedData.status = cleanStatus;

        // Prevent reopening the trades that are closed
        if (existingTrade.status === "CLOSED" && updatedData.status === "OPEN") {
            return res.status(400).json({
                success: false,
                message: "Closed trades cannot be reopened"
            });
        }

        // Entry price validation
        if (trade.entry_price !== undefined) {
            const entryPrice = Number(trade.entry_price);

            if (!Number.isFinite(entryPrice) || entryPrice <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Entry price must be a positive number"
                });
            }

            trade.entry_price = entryPrice;
        }

        // Position size validation
        if (trade.position_size !== undefined) {
            const positionSize = Number(trade.position_size);

            if (!Number.isFinite(positionSize) || positionSize <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Position size must be a positive number"
                });
            }

            trade.position_size = positionSize;
        }

        // Stop loss validation
        if (trade.stop_loss !== undefined && trade.stop_loss !== null) {
            const stopLoss = Number(trade.stop_loss);

            if (!Number.isFinite(stopLoss) || stopLoss <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Stop loss must be a positive number or null"
                });
            }

            trade.stop_loss = stopLoss;
        }

        // Take profit validation
        if (trade.take_profit !== undefined && trade.take_profit !== null) {
            const takeProfit = Number(trade.take_profit);

            if (!Number.isFinite(takeProfit) || takeProfit <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Take profit must be a positive number or null"
                });
            }

            trade.take_profit = takeProfit;
        }

        // Exit price validation
        if (trade.exit_price !== undefined && trade.exit_price !== null) {
            const exitPrice = Number(trade.exit_price);

            if (!Number.isFinite(exitPrice) || exitPrice <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Exit price must be a positive number or null"
                });
            }

            trade.exit_price = exitPrice;
        }

        // Profit/loss validation
        if (trade.profit_loss !== undefined && trade.profit_loss !== null) {
            const profitLoss = Number(trade.profit_loss);

            if (!Number.isFinite(profitLoss)) {
                return res.status(400).json({
                    success: false,
                    message: "Profit/loss must be a valid number or null"
                });
            }

            trade.profit_loss = profitLoss;
        }

        // Close reason validation
        if (trade.close_reason !== undefined && trade.close_reason !== null) {
            if (typeof trade.close_reason !== 'string') {
                return res.status(400).json({
                    success: false,
                    message: "Close reason must be a string"
                });
            }

            const closeReason = trade.close_reason.trim().toUpperCase();

            const validReasons = [ 'TAKE_PROFIT', 'STOP_LOSS', 'MANUAL', 'OTHER' ];

            if (!validReasons.includes(closeReason)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid close reason"
                });
            }

            trade.close_reason = closeReason;
        }

        // Close time validation
        if (trade.close_time !== undefined && trade.close_time !== null) {
            if (!isValidDateTime(trade.close_time)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid close time format"
                });
            }
        }

        // Update merged data with validated values
        Object.assign(updatedData, trade);

        // Preserve normalized status
        updatedData.status = cleanStatus;

        // Validate stop loss and take profit placement
        const entryPrice = Number(updatedData.entry_price);
        const stopLoss = updatedData.stop_loss;
        const takeProfit = updatedData.take_profit;

        if (updatedData.trade_type === "BUY") {
            if (stopLoss !== null && stopLoss !== undefined && Number(stopLoss) >= entryPrice) {
                return res.status(400).json({
                    success: false,
                    message: "BUY trade stop loss must be below entry price"
                });
            }

            if (takeProfit !== null && takeProfit !== undefined && Number(takeProfit) <= entryPrice) {
                return res.status(400).json({
                    success: false,
                    message: "BUY trade take profit must be above entry price"
                });
            }
        }

        if (updatedData.trade_type === "SELL") {
            if (stopLoss !== null && stopLoss !== undefined && Number(stopLoss) <= entryPrice) {
                return res.status(400).json({
                    success: false,
                    message: "SELL trade stop loss must be above entry price"
                });
            }

            if (takeProfit !== null && takeProfit !== undefined && Number(takeProfit) >= entryPrice) {
                return res.status(400).json({
                    success: false,
                    message: "SELL trade take profit must be below entry price"
                });
            }
        }

        // Validate closing details
        if (
            cleanStatus === "OPEN" &&
            (
                (updatedData.close_time !== null && updatedData.close_time !== undefined && updatedData.close_time !== "") ||
                (updatedData.exit_price !== null && updatedData.exit_price !== undefined && updatedData.exit_price !== "") ||
                (updatedData.profit_loss !== null && updatedData.profit_loss !== undefined && updatedData.profit_loss !== "") ||
                (updatedData.close_reason !== null && updatedData.close_reason !== undefined && updatedData.close_reason !== "")
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Open trades cannot have closing details"
            });
        }

        if (
            cleanStatus === "CLOSED" &&
            (
                updatedData.close_time === null || updatedData.close_time === undefined || updatedData.close_time === "" ||
                updatedData.exit_price === null || updatedData.exit_price === undefined || updatedData.exit_price === "" ||
                updatedData.profit_loss === null || updatedData.profit_loss === undefined || updatedData.profit_loss === "" ||
                updatedData.close_reason === null || updatedData.close_reason === undefined || updatedData.close_reason === ""
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Closed trades must have closing details"
            });
        }

        // Validate closing time is not earlier than opening time
        if (cleanStatus === "CLOSED") {
            const openTime = new Date(updatedData.open_time);
            const closeTime = new Date(updatedData.close_time);

            if (
                isNaN(openTime.getTime()) ||
                isNaN(closeTime.getTime()) ||
                closeTime < openTime
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Close time cannot be earlier than open time"
                });
            }
        }

        // Update trade in database
        const [result] = await pool.query(
            `UPDATE trades SET
                status = ?,
                entry_price = ?,
                position_size = ?,
                stop_loss = ?,
                take_profit = ?,
                close_time = ?,
                exit_price = ?,
                profit_loss = ?,
                close_reason = ?
            WHERE trade_id = ?`,
            [
                updatedData.status,
                updatedData.entry_price,
                updatedData.position_size,
                updatedData.stop_loss,
                updatedData.take_profit,
                updatedData.close_time,
                updatedData.exit_price,
                updatedData.profit_loss,
                updatedData.close_reason,
                id
            ]
        );

        return res.status(200).json({
            success: true,
            message: "Trade updated successfully",
            data: updatedData
        });
    } catch (error) {
        console.error("Error updating the trade", error);

        res.status(500).json({
            success: false,
            message: "Failed to update trade"
        });
    }
};

// Delete a trade
const deleteTrade = async (req, res) => {
    const id = Number(req.params.id);

    // Validate trade ID
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid trade ID"
        });
    }

    let connection;

    try {
        connection = await pool.getConnection();

        await connection.beginTransaction();

        // Check whether the trade exists and lock its row
        const [trade] = await connection.query(
            "SELECT trade_id FROM trades WHERE trade_id = ? FOR UPDATE",
            [id]
        );

        if (trade.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Trade not found"
            });
        }

        // Check whether journal notes are linked to this trade
        const [notes] = await connection.query(
            "SELECT note_id FROM trade_notes WHERE trade_id = ? LIMIT 1",
            [id]
        );

        if (notes.length > 0) {
            await connection.rollback();

            return res.status(409).json({
                success: false,
                message: "Cannot delete a trade that has journal notes"
            });
        }

        // Remove trade-tag associations
        await connection.execute(
            "DELETE FROM trade_tags WHERE trade_id = ?",
            [id]
        );

        // Delete the trade
        await connection.execute(
            "DELETE FROM trades WHERE trade_id = ?",
            [id]
        );

        await connection.commit();

        return res.status(200).json({
            success: true,
            message: "Trade deleted successfully"
        });
    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error("Error deleting trade:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete trade"
        });
    } finally {
        if (connection) {
            connection.release();
        }
    }
};

module.exports = {
    getTrades,
    getTradeById,
    createTrade,
    updateTrade,
    deleteTrade
};