const pool = require("../config/db");

// Fetch trading accounts
const getAccounts = async (req, res) => {
    try {
        const [accounts] = await pool.query(
            "SELECT * FROM trading_accounts ORDER BY account_id"
        );

        res.status(200).json({
            success: true,
            count: accounts.length,
            data: accounts
        });
    } catch (error) {
        console.error("Error fetching accounts:", error.message);

        res.status(500).json({
            success:false,
            message: "Failed to retrieve trading accounts"
        });
    }
};

// Fetch a trading account by ID
const getAccountById = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid account ID"
            });
        }

        const [accounts] = await pool.query(
            "SELECT * FROM trading_accounts WHERE account_id = ?", [id]
        );

        if (accounts.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Trading account not found"
            });
        }

        res.status(200).json({
            success: true,
            data: accounts[0]
        });
    } catch (error) {
        console.error("Error fetching account:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve trading account"
        });
    }
};

// Create a trading account
const createAccount = async (req, res) => {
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

    try {
        const {
            user_id,
            account_name,
            initial_balance,
            currency
        } = req.body;

        // Vaildate required fields
        if (
            user_id === undefined ||
            account_name === undefined ||
            initial_balance === undefined ||
            currency === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // Validate the user_id
        const userId = Number(user_id);

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({
                success: false,
                message: "user_id must be positive integer"
            });
        }

        // Validate the account_name
        if (
            typeof account_name !== "string" ||
            account_name.trim().length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Account name cannot be empty"
            });
        }

        if (account_name.trim().length > 100) {
            return res.status(400).json({
                success: false,
                message: "Account name cannot exceed 100 characters"
            });
        }

        // Validate the balance
        const balance = Number(initial_balance);

        if (initial_balance === null ||
            initial_balance === "" ||
            !Number.isFinite(balance) ||
            balance <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Initial balance must be positive number"
            });
        }

        if (Math.round(balance * 100) / 100 !== balance) {
            return res.status(400).json({
                success: false,
                message: "Initial balance cannot have more than two decimal places"
            });
        }

        // Validate the currency
        if (
            typeof currency !== "string" ||
            !/^[A-Za-z]{3}$/.test(currency)
        ) {
            return res.status(400).json({
                success: false,
                message: "Currency must be a three-letter code, such as USD"
            });
        }

        const normalizedCurrency = currency.toUpperCase();

        // Check whether the user exists
        const [users] = await pool.query(
            "SELECT user_id FROM users WHERE user_id = ?", [userId]
        );

        if (users.length === 0 ) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Insert the new account into MySQL
        const [result] = await pool.query(
            `INSERT INTO trading_accounts
                (user_id, account_name, initial_balance, currency)
            VALUES (?, ?, ?, ?)`,
            [userId, account_name.trim(), balance, normalizedCurrency]
        );

        res.status(201).json({
            success: true,
            message: "Trading account created successfully",
            data: {
                account_id: result.insertId,
                user_id: userId,
                account_name: account_name.trim(),
                initial_balance: balance,
                currency: normalizedCurrency
            }
        });
    } catch (error) {
        console.error("Error creating account:", error);

        console.error("Error details:", {
            message: error.message,
            code: error.code,
            errno: error.errno,
            sqlMessage: error.sqlMessage,
            sql: error.sql
        });

        res.status(500).json({
            success: false,
            message: "Failed to create trading account"
        });
    }
};

// Update a trading account
const updateAccount = async (req, res) => {
    try {
        const id = Number(req.params.id);

        // Validate account id
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "account_id must be a positive integer"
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
            account_name,
            initial_balance,
            currency
        } = req.body;

        // Validate required fields
        if (
            account_name === undefined ||
            initial_balance === undefined ||
            currency === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // Validate the account_name
        if (typeof account_name !== 'string' ||
            account_name.trim().length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Account name cannot be empty"
            });
        }

        if (account_name.trim().length > 100) {
            return res.status(400).json({
                success: false,
                message: "Account name cannot exceed 100 characters"
            });
        }

        // Validate the balance
        const balance = Number(initial_balance);

        if (initial_balance === null ||
            initial_balance === "" ||
            !Number.isFinite(balance) ||
            balance <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Initial balance must be positive number"
            });
        }

        if (Math.round(balance * 100) / 100 !== balance) {
            return res.status(400).json({
                success: false,
                message: "Initial balance cannot have more than two decimal places"
            });
        }

        // Validate the currency
        if (
            typeof currency !== "string" ||
            !/^[A-Za-z]{3}$/.test(currency)
        ) {
            return res.status(400).json({
                success: false,
                message: "Currency must be a three-letter code, such as USD"
            });
        }

        const normalizedCurrency = currency.toUpperCase();

        // Find the account
        const [accounts] = await pool.query(
            "SELECT * FROM trading_accounts WHERE account_id = ?", [id]
        );

        if (accounts.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Account not found"
            });
        }

        // Update the account in mySQL
        await pool.query(
            `UPDATE trading_accounts
            SET account_name = ?, initial_balance = ?, currency = ?
            WHERE account_id = ?`,
            [account_name.trim(), balance, normalizedCurrency, id]
        );

        res.status(200).json({
            success: true,
            message: "Trading account updated successfully",
            data: {
                account_id: id,
                account_name: account_name.trim(),
                initial_balance: balance,
                currency: normalizedCurrency
            }
        });
    } catch (error) {
        console.error("Error updating the account", error);

        console.error("Error details:", {
            message: error.message,
            code: error.code,
            errno: error.errno,
            sqlMessage: error.sqlMessage,
            sql: error.sql
        });

        res.status(500).json({
            success: false,
            message: "Failed to update the trading account"
        });
    }
};

// Delete a trading account
const deleteAccount = async (req, res) => {
    try {
        const id = Number(req.params.id);

        // Validate the account id
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Account id must be a positive integer"
            });
        }

        // Find the account
        const [accounts] = await pool.query(
            "SELECT account_id FROM trading_accounts WHERE account_id = ?", [id]
        );

        if (accounts.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Account not found"
            });
        }

        // Check whether the account has associated trades
        const [trades] = await pool.query(
            "SELECT trade_id FROM trades WHERE account_id = ? LIMIT 1",
            [id]
        );

        if (trades.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete this account because it has associated trades"
            });
        }

        // Delete the account
        await pool.query(
            "DELETE FROM trading_accounts WHERE account_id = ?",
            [id]
        );

        res.status(200).json({
            success: true,
            message: "Account deleted successfully",
            data: {
                account_id: id
            }
        });
    } catch (error) {
        console.error("Error deleting account:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete the account"
        });
    }
};

module.exports = {
    getAccounts,
    getAccountById,
    createAccount,
    updateAccount,
    deleteAccount
};