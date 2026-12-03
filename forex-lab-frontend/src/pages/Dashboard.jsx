import {
    Wallet,
    Target,
    TrendingUp,
    BarChart3,
} from "lucide-react";

import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ReferenceLine,
    BarChart,
    Bar,
} from "recharts";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { 
    getDashboardSummary,
    getTradeStatistics,
    getMonthlyProfitLoss,
    getInstrumentPerformance,
    getSessionPerformance,
} from "../services/dashboardService";

import { getRecentTrades } from "../services/tradeService";

import "../styles/dashboard.css";

function Dashboard() {
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [tradeStatistics, setTradeStatistics] = useState(null);
    const [recentTrades, setRecentTrades] = useState([]);
    const [tradesLoading, setTradesLoading] = useState(true);
    const [monthlyProfitLoss, setMonthlyProfitLoss] = useState([]);
    const [chartLoading, setChartLoading] = useState(true);
    const [instrumentPerformance, setInstrumentPerformance] = useState([]);
    const [instrumentLoading, setInstrumentLoading] = useState(true);
    const [sessionPerformance, setSessionPerformance] = useState([]);
    const [sessionLoading, setSessionLoading] = useState(true);
    const navigate = useNavigate();

    // Format monthly performance data
    const formattedMonthlyData = monthlyProfitLoss.map((item) => ({
        month: new Date(`${item.month}-01`).toLocaleDateString("en-US", {
            month: "short",
            year: "2-digit",
        }),
        profit_loss: Number(item.profit_loss),
    }));

    // Format instrument performance data
    const formattedInstrumentData = instrumentPerformance.map((item) => ({
        symbol: item.symbol,
        profit_loss: Number(item.total_profit_loss),
    }));

    // Format trading session performance data
    const formattedSessionData = sessionPerformance.map((item) => ({
        session: item.session_name,
        profit_loss: Number(item.total_profit_loss),
    }));

    // Summary Cards
    const summaryCards = [
        {
            title: "Total Trades",
            value: summary?.total_trades ?? 0,
            description: "All recorded trades",
            icon: BarChart3,
            valueClass: "neutral",
        },
        {
            title: "Win Rate",
            value: `${summary?.win_rate ?? 0}%`,
            description: "Winning trades percentage",
            icon: Target,
            valueClass: "accent",
        },
        {
            title: "Total Profit / Loss",
            value: `$${Number(summary?.total_profit_loss ?? 0).toFixed(2)}`,
            description: "Overall trading performance",
            icon: Wallet,
            valueClass:
                Number(summary?.total_profit_loss ?? 0) > 0
                    ? "positive"
                    : Number(summary?.total_profit_loss ?? 0) < 0
                        ? "negative"
                        : "neutral",
        },
        {
            title: "Profit Factor",
            value: tradeStatistics?.profit_factor ?? "0.00",
            description: "Gross profit / gross loss",
            icon: TrendingUp,
            valueClass: "neutral",
        },
    ];

    useEffect(() => {
        const fetchSummary = async () => {
            try {
                setLoading(true);

                const data = await getDashboardSummary();
                setSummary(data.data);
                
                const statistics = await getTradeStatistics();
                setTradeStatistics(statistics.data);
            } catch (error) {
                console.error("Failed to fetch dashboard summary:", error);
                setError("Unable to load dashboard summary.");
            } finally {
                setLoading(false);
            }
        };

        fetchSummary();
    }, []);

    useEffect(() => {
        const fetchRecentTrades = async () => {
            try {
                setTradesLoading(true);

                const response = await getRecentTrades();
                setRecentTrades(response.data);
            } catch (error) {
                console.log("Failed to fetch trades:", error);
            } finally {
                setTradesLoading(false);
            }
        };

        fetchRecentTrades();
    }, []);

    useEffect(() => {
        const fetchMonthlyProfitLoss = async () => {
            try {
                setChartLoading(true);

                const response = await getMonthlyProfitLoss();
                setMonthlyProfitLoss(response.data);
            } catch (error) {
                console.error("Failed to fetch monthly Profit/Loss:", error);
            } finally {
                setChartLoading(false);
            }
        };

        fetchMonthlyProfitLoss();
    }, []);

    useEffect(() => {
        const fetchInstrumentPerformance = async () => {
            try {
                setInstrumentLoading(true);

                const response = await getInstrumentPerformance();
                setInstrumentPerformance(response.data);
            } catch (error) {
                console.error("Failed to fetch instrument performance:", error);
            } finally {
                setInstrumentLoading(false);
            }
        };

        fetchInstrumentPerformance();
    }, []);

    useEffect(() => {
        const fetchSessionPerformance = async () => {
            try {
                setSessionLoading(true);

                const response = await getSessionPerformance();
                setSessionPerformance(response.data);
            } catch (error) {
                console.log("Failed to fetch session performance:", error);
            } finally {
                setSessionLoading(false);
            }
        };

        fetchSessionPerformance();
    }, []);

    return (
        <div className="dashboard">

            {/* Dashboard heading */}
            <div className="dashboard-heading">
                <div>
                    <h2>Dashboard Overview</h2>
                    <p>Monitor your trading performance and progress</p>
                </div>
            </div>

            {error && (
                <p className="error-message">{error}</p>
            )}

            {/* Summary cards */}
            <div className="summary-grid">
                {summaryCards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <div className="summary-card" key={card.title}>
                            <div className="summary-card-top">
                                <span>{card.title}</span>

                                <div className="summary-icon">
                                    <Icon size={19} />
                                </div>
                            </div>

                            <h3 className={`summary-value ${card.valueClass}`}>
                                {loading ? "..." : card.value}
                            </h3>
                            <p>{card.description}</p>
                        </div>
                    );
                })}
            </div>

            {/* Analytics section */}
            <div className="analytics-grid">

                {/* Monthly Profit/Loss */}
                <div className="analytics-card">
                    <div className="analytics-card-header">
                        <div>
                            <h3>Monthly Profit / Loss</h3>
                            <p>Your trading performance over the last 6 months.</p>
                        </div>
                    </div>

                    <div className="chart-placeholder">
                        <div className="chart-container">
                            {chartLoading ? (
                                <p>Loading chart...</p>
                            ) : formattedMonthlyData.length === 0 ? (
                                <p>No monthly trading data available.</p>
                            ) : (
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={formattedMonthlyData}>
                                        <CartesianGrid strokeDasharray= "3 3" stroke="var(--border-color)" />
                                        <ReferenceLine
                                            y={0}
                                            stroke="var(--text-muted)"
                                            strokeDasharray="5 5"
                                        />
                                        <XAxis 
                                            dataKey="month"
                                            stroke="var(--text-secondary)"
                                        />
                                        <YAxis 
                                            stroke="var(--text-secondary)" 
                                            domain={[
                                                (dataMin) => Math.min(0, dataMin),
                                                (dataMax) => Math.max(0, dataMax),
                                            ]}
                                        />
                                        <Tooltip 
                                            formatter={(value) => [`$${Number(value).toFixed(2)}`, "Profit / Loss"]}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="profit_loss"
                                            stroke="#3b82f6"
                                            strokeWidth={3}
                                            dot={{ r: 5 }}
                                            activeDot={{ r: 7 }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </div>
                </div>

                {/* Instrument Performance */}
                <div className="analytics-card">
                    <div className="analytics-card-header">
                        <div>
                            <h3>Instrument Performance</h3>
                            <p>Performance by trading instrument.</p>
                        </div>
                    </div>

                    <div className="chart-placeholder">
                        <div className="chart-container">
                            {instrumentLoading ? (
                                <p>Loading chart...</p>
                            ) : formattedInstrumentData.length === 0 ? (
                                <p>No instrument performance data available.</p>
                            ) : (
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={formattedInstrumentData}>
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="var(--border-color)"
                                        />
                                        <XAxis
                                            dataKey="symbol"
                                            stroke="var(--border-color)"
                                        />
                                        <YAxis
                                            stroke="var(--text-secondary)"
                                        />
                                        <Tooltip
                                            cursor={false}
                                            formatter={(value) => [
                                                `$${Number(value).toFixed(2)}`,
                                                "Profit / Loss",
                                            ]}
                                        />
                                        <ReferenceLine
                                            y={0}
                                            stroke="var(--text-muted)"
                                            strokeDasharray="5 5"
                                        />
                                        <Bar
                                            dataKey="profit_loss"
                                            fill="#3b82f6"
                                            radius={[5, 5, 0, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </div>
                </div>

                {/* Trading Session Performance */}
                <div className="analytics-card">
                    <div className="analytics-card-header">
                        <h3>Trading Session Performance</h3>
                        <p>Profit and loss by trading session</p>
                    </div>

                    <div className="chart-placeholder">
                        <div className="chart-container">
                            {sessionLoading ? (
                                <p>Loading session performance...</p>
                            ) : (
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={formattedSessionData}>
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="var(--border-color)"
                                        />
                                        <XAxis
                                            dataKey="session"
                                            stroke="var(--text-secondary)"
                                        />
                                        <YAxis stroke="var(--text-secondary)" />
                                        <Tooltip
                                            cursor={false}
                                            formatter={(value) => [
                                                `$${Number(value).toFixed(2)}`,
                                                "Profit / Loss",
                                            ]}
                                        />
                                        <ReferenceLine
                                            y={0}
                                            stroke="var(--text-muted)"
                                            strokeDasharray="5 5"
                                        />
                                        <Bar
                                            dataKey="profit_loss"
                                            fill="#3b82f6"
                                            radius={[5, 5, 0, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Trade Statistics */}
            <div className="statistics-section">
                <div className="analytics-card-header">
                    <h3>Trade Statistics</h3>
                    <p>Detailed insights into your trading performance.</p>
                </div>

                <div className="statistics-grid">
                    <div className="statistic-item positive">
                        <span>Average Winning Trade</span>
                        <h3>
                            ${Number(tradeStatistics?.average_winning_trade || 0).toFixed(2)}
                        </h3>
                    </div>

                    <div className="statistic-item negative">
                        <span>Average Losing trade</span>
                        <h3>
                            ${Number(tradeStatistics?.average_losing_trade || 0).toFixed(2)}
                        </h3>
                    </div>

                    <div className="statistic-item positive">
                        <span>Largest Winning Trade</span>
                        <h3>
                            ${Number(tradeStatistics?.largest_winning_trade || 0).toFixed(2)}
                        </h3>
                    </div>

                    <div className="statistic-item negative">
                        <span>Largest Losing Trade</span>
                        <h3>
                            ${Number(tradeStatistics?.largest_losing_trade || 0).toFixed(2)}
                        </h3>
                    </div>

                    <div className="statistic-item positive">
                        <span>Gross Profit</span>
                        <h3>
                            ${Number(tradeStatistics?.gross_profit || 0).toFixed(2)}
                        </h3>
                    </div>

                    <div className="statistic-item negative">
                        <span>Gross Loss</span>
                        <h3>
                            ${Number(tradeStatistics?.gross_loss || 0).toFixed(2)}
                        </h3>
                    </div>

                    <div className="statistic-item neutral">
                        <span>Profit Factor</span>
                        <h3>
                            {Number(tradeStatistics?.profit_factor || 0).toFixed(2)}
                        </h3>
                    </div>
                </div>
            </div>

            {/* Recent Trades */}
            <div className="recent-trades-card">
                <div className="recent-trades-header">
                    <div>
                        <h3>Recent Trades</h3>
                        <p>Your latest trading activities.</p>
                    </div>

                    <button 
                        className="view-all-button"
                        onClick={() => navigate("/trades")}
                    >
                        View All
                    </button>
                </div>

                <div className="table-wrapper">
                    <table className="trades-table">
                        <thead>
                            <tr>
                                <th>Instrument</th>
                                <th>Type</th>
                                <th>Entry Price</th>
                                <th>Exit Price</th>
                                <th>Profit / Loss</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {tradesLoading ? (
                                <tr>
                                    <td colSpan="6" className="empty-table">
                                        Loading recent trades...
                                    </td>
                                </tr>
                            ) : recentTrades.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="empty-table">
                                        No recent trades to display.
                                    </td>
                                </tr>
                            ) : (
                                recentTrades.map((trade) => (
                                    <tr key={trade.trade_id}>
                                        <td>{trade.symbol}</td>
                                        <td>
                                            <span className={`trade-type ${trade.trade_type.toLowerCase()}`}>
                                                {trade.trade_type}
                                            </span>
                                        </td>
                                        <td>{Number(trade.entry_price).toFixed(5)}</td>
                                        <td>
                                            {trade.exit_price
                                                ? Number(trade.exit_price).toFixed(5)
                                                : "-"
                                            }
                                        </td>
                                        <td
                                            className={
                                                trade.profit_loss > 0
                                                    ? "profit-positive"
                                                    : trade.profit_loss < 0
                                                    ? "profit-negative"
                                                    : ""
                                            }
                                        >
                                            {trade.profit_loss !== null
                                                ? `$${Number(trade.profit_loss).toFixed(2)}`
                                                : "-"
                                            }
                                        </td>
                                        <td>
                                            <span className={`trade-status ${trade.status.toLowerCase()}`}>
                                                {trade.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;