const pool = require("../config/db");

// Get dashboard summary
const getDashboardSummary = async (req, res) => {
    try {
        const [summary] = await pool.query(`
            SELECT
                COUNT(*) AS total_trades,
                
                COALESCE(SUM(CASE
                    WHEN status = 'OPEN' THEN 1
                    ELSE 0
                END), 0) AS open_trades,
                
                COALESCE(SUM(CASE
                    WHEN status = 'CLOSED' THEN 1
                    ELSE 0
                END), 0) AS closed_trades,
                
                COALESCE(SUM(CASE
                    WHEN status = 'CLOSED' AND profit_loss > 0 THEN 1
                    ELSE 0
                END), 0) AS winning_trades,
                
                COALESCE(SUM(CASE
                    WHEN status = 'CLOSED' AND profit_loss < 0 THEN 1
                    ELSE 0
                END), 0) AS losing_trades,
                
                COALESCE(SUM(CASE
                    WHEN status = 'CLOSED' AND profit_loss = 0 THEN 1
                    ELSE 0
                END), 0) AS breakeven_trades,

                ROUND(
                    (
                        SUM(CASE
                            WHEN status = 'CLOSED' AND profit_loss > 0 THEN 1
                            ELSE 0
                        END) * 100.0
                    ) /
                    NULLIF(
                        SUM(CASE
                            WHEN status = 'CLOSED' THEN 1
                            ELSE 0
                        END),
                        0
                    ),
                    2
                ) AS win_rate,
                
                COALESCE(SUM(
                    CASE
                        WHEN status = 'CLOSED' THEN profit_loss
                        ELSE 0
                    END
                ), 0) AS total_profit_loss

            FROM trades
        `);

        return res.status(200).json({
            success: true,
            data: summary[0]
        });
    } catch (error) {
        console.error("Error fetching dashboard summary:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard summary"
        });
    }
};

// Get the five most recent trades
const getRecentTrades = async (req, res) => {
    try {
        const [trades] = await pool.query(`
            SELECT
                t.trade_id,
                a.account_name,
                s.strategy_name,
                i.symbol,
                ts.session_name,
                t.trade_type,
                t.status,
                t.entry_price,
                t.exit_price,
                t.profit_loss,
                t.open_time,
                t.close_time
            FROM trades t
            JOIN trading_accounts a
                ON t.account_id = a.account_id
            JOIN strategies s 
                ON t.strategy_id = s.strategy_id
            JOIN instruments i
                ON t.instrument_id = i.instrument_id
            JOIN trading_sessions ts
                ON t.session_id = ts.session_id
            ORDER BY t.open_time DESC
            LIMIT 5
        `);

        return res.status(200).json({
            success: true,
            count: trades.length,
            data: trades
        });
    } catch (error) {
        console.error("Error fetching recent trades:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch recent trades"
        });
    }
};

// Get monthly profit/loss for the last six calendar months
const getMonthlyProfitLoss = async (req, res) => {
    try {
        const [results] = await pool.query(`
            SELECT
                DATE_FORMAT(close_time, '%Y-%m') AS month,
                COUNT(*) AS total_trades,
                SUM(profit_loss) AS profit_loss
            FROM trades
            WHERE
                status = 'CLOSED'
                AND close_time >= DATE_FORMAT(
                    DATE_SUB(CURDATE(), INTERVAL 5 MONTH),
                    '%Y-%m-01'
                )
            GROUP BY
                YEAR(close_time),
                MONTH(close_time)
            ORDER BY
                YEAR(close_time),
                MONTH(close_time)
        `);

        return res.status(200).json({
            success: true,
            count: results.length,
            data: results
        });
    } catch (error) {
        console.error("Error fetching monthly profit/loss:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch monthly profit/loss"
        });
    }
};

// Get trading performance by instrument
const getInstrumentPerformance = async (req, res) => {
    try {
        const [results] = await pool.query(`
            SELECT
                i.instrument_id,
                i.symbol,
                
                COUNT(*) AS total_trades,
                
                SUM(CASE
                    WHEN t.profit_loss > 0 THEN 1
                    ELSE 0
                END) AS winning_trades,
                
                SUM(CASE
                    WHEN t.profit_loss < 0 THEN 1
                    ELSE 0
                END) AS losing_trades,
                
                SUM(CASE
                    WHEN t.profit_loss = 0 THEN 1
                    ELSE 0
                END) AS breakeven_trades,
                
                ROUND(
                    SUM(CASE
                        WHEN t.profit_loss > 0 THEN 1
                        ELSE 0
                    END) * 100.0 / COUNT(*),
                    2
                ) AS win_rate,
                
                SUM(t.profit_loss) AS total_profit_loss
            FROM trades t
            
            JOIN instruments i
                ON t.instrument_id = i.instrument_id
            
            WHERE t.status = 'CLOSED'
            
            GROUP BY
                i.instrument_id,
                i.symbol
            
            ORDER BY total_profit_loss DESC    
        `);

        return res.status(200).json({
            success: true,
            count: results.length,
            data: results
        });
    } catch (error) {
        console.error("Error fetching instrument preformance:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch instrument performance"
        });
    }
};

// Get trading performance by session
const getSessionPerformance = async (req, res) => {
    try {
        const [results] = await pool.query(`
            SELECT
                ts.session_id,
                ts.session_name,

                COUNT(*) AS total_trades,
                
                SUM(CASE
                    WHEN t.profit_loss > 0 THEN 1
                    ELSE 0
                END) AS winning_trades,
                
                SUM(CASE
                    WHEN t.profit_loss < 0 THEN 1
                    ELSE 0
                END) AS losing_trades,
                
                SUM(CASE
                    WHEN t.profit_loss = 0 THEN 1
                    ELSE 0
                END) AS breakeven_trades,
                
                ROUND(
                    SUM(CASE
                        WHEN t.profit_loss > 0 THEN 1
                        ELSE 0
                    END) * 100.0 / COUNT(*),
                    2
                ) AS win_rate,
                 
                SUM(t.profit_loss) AS total_profit_loss
                
            FROM trades t
            
            JOIN trading_sessions ts
                ON t.session_id = ts.session_id
                
            WHERE t.status = 'CLOSED'
            
            GROUP BY
                ts.session_id,
                ts.session_name
                
            ORDER BY total_profit_loss DESC
        `);

        return res.status(200).json({
            success: true,
            count: results.length,
            data: results
        });
    } catch (error) {
        console.error("Error fetching session performance:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch session performance"
        });
    }
};

// Get overall trade statistics
const getTradeStatistics = async (req, res) => {
    try {
        const [results] = await pool.query(`
            SELECT
                AVG(CASE
                    WHEN profit_loss > 0 THEN profit_loss
                    ELSE NULL
                END) AS average_winning_trade,
                
                AVG(CASE
                    WHEN profit_loss < 0 THEN profit_loss
                    ELSE NULL
                END) AS average_losing_trade,
                
                MAX(CASE
                    WHEN profit_loss > 0 THEN profit_loss
                    ELSE NULL
                END) AS largest_winning_trade,
                
                MIN(CASE
                    WHEN profit_loss < 0 THEN profit_loss
                    ELSE NULL
                END) AS largest_losing_trade,
                
                COALESCE(SUM(CASE
                    WHEN profit_loss > 0 THEN profit_loss
                    ELSE 0
                END), 0) AS gross_profit,
                
                COALESCE(ABS(SUM(CASE
                    WHEN profit_loss < 0 THEN profit_loss
                    ELSE 0
                END)), 0) AS gross_loss,
                
                ROUND(
                    SUM(CASE
                        WHEN profit_loss > 0 THEN profit_loss
                        ELSE 0
                    END) /
                    NULLIF(
                        ABS(SUM(CASE
                            WHEN profit_loss < 0 THEN profit_loss
                            ELSE 0
                        END)),
                        0
                    ),
                    2
                ) AS profit_factor
                
            FROM trades
            WHERE status = 'CLOSED'
        `);

        return res.status(200).json({
            success: true,
            data: results[0]
        });
    } catch (error) {
        console.error("Error fetching trade statistics:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch trade statistics"
        });
    }
};

module.exports = { 
    getDashboardSummary,
    getRecentTrades,
    getMonthlyProfitLoss,
    getInstrumentPerformance,
    getSessionPerformance,
    getTradeStatistics
 };