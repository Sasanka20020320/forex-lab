import {
    Wallet,
    Target,
    TrendingUp,
    BarChart3,
} from "lucide-react";

import "../styles/dashboard.css";

const summaryCards = [
    {
        title: "Total Trades",
        value: "0",
        description: "All recorded trades",
        icon: BarChart3
    },
    {
        title: "Win Rate",
        value: "0%",
        description: "Winning trades percentage",
        icon: Target,
    },
    {
        title: "Total Profit / Loss",
        value: "$0.00",
        description: "Overall trading performance",
        icon: Wallet,
    },
    {
        title: "Profit Factor",
        value: "0.00",
        description: "Gross profit / gross loss",
        icon: TrendingUp,
    },
];

function Dashboard() {
    return (
        <div className="dashboard">

            {/* Dashboard heading */}
            <div className="dashboard-heading">
                <div>
                    <h2>Dashboard Overview</h2>
                    <p>Monitor your trading performance and progress</p>
                </div>
            </div>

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

                            <h3>{card.value}</h3>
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
                        <p>Monthly Profit / Loss Chart</p>
                        <span>Chart will appear here.</span>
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
                        <p>Instrument Performance Chart</p>
                        <span>Chart will appear here.</span>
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

                    <button className="view-all-button">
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
                            <tr>
                                <td colSpan="6" className="empty-table">
                                    No recent trades to display.
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;