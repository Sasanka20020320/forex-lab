import { useEffect, useState } from "react";

import { getAllTrades, createTrade, deleteTrade, updateTrade } from "../services/tradeService";
import { getAllAccounts } from "../services/accountService";
import { getAllStrategies } from "../services/strategyService";
import { getAllInstruments } from "../services/instrumentService";
import { getAllSessions } from "../services/sessionService";

import { Plus } from "lucide-react";

import "../styles/trades.css"

function Trades() {
    const [trades, setTrades] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingTradeId, setEditingTradeId] = useState(null);

    const [formData, setFormData] = useState({
        account_id: "",
        strategy_id: "",
        instrument_id: "",
        session_id: "",
        trade_type: "BUY",
        status: "OPEN",
        open_time: "",
        entry_price: "",
        position_size: "",
        stop_loss: "",
        take_profit: "",
        close_time: "",
        exit_price: "",
        profit_loss: "",
        close_reason: ""
    });

    const [accounts, setAccounts] = useState([]);
    const [strategies, setStrategies] = useState([]);
    const [instruments, setInstruments] = useState([]);
    const [sessions, setSessions] = useState([]);

    useEffect(() => {
        const fetchTrades = async () => {
            try {
                const response = await getAllTrades();
                setTrades(response.data || []);

                const accountsResponse = await getAllAccounts();
                const strategiesResponse = await getAllStrategies();
                const instrumentsResponse = await getAllInstruments();
                const sessionsResponse = await getAllSessions();

                setAccounts(accountsResponse.data || []);
                setStrategies(strategiesResponse.data || []);
                setInstruments(instrumentsResponse.data || []);
                setSessions(sessionsResponse.data || []);
            } catch (error) {
                console.error("Error fetching trades:", error);
                setError("Failed to load trades.");
            } finally {
                setLoading(false);
            }
        };

        fetchTrades();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleEdit = (trade) => {
        setEditingTradeId(trade.trade_id);

        setFormData({
            account_id: trade.account_id,
            strategy_id: trade.strategy_id,
            instrument_id: trade.instrument_id,
            session_id: trade.session_id,
            trade_type: trade.trade_type,
            status: trade.status,
            open_time: trade.open_time?.replace(" ", "T").slice(0, 16) || "",
            entry_price: trade.entry_price,
            position_size: trade.position_size,
            stop_loss: trade.stop_loss || "",
            take_profit: trade.take_profit || "",
            close_time: trade.close_time?.replace(" ", "T").slice(0, 16) || "",
            exit_price: trade.exit_price || "",
            profit_loss: trade.profit_loss || "",
            close_reason: trade.close_reason || ""
        });

        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const payload = {
                ...formData,
                account_id: Number(formData.account_id),
                strategy_id: Number(formData.strategy_id),
                instrument_id: Number(formData.instrument_id),
                session_id: Number(formData.session_id),
                entry_price: Number(formData.entry_price),
                position_size: Number(formData.position_size),
                stop_loss: formData.stop_loss ? Number(formData.stop_loss) : null,
                take_profit: formData.take_profit ? Number(formData.take_profit) : null,
                open_time: formData.open_time.replace("T", " ") + ":00",
            };

            if (formData.status === "CLOSED") {
                payload.close_time = formData.close_time.replace("T", " ") + ":00";
                payload.exit_price = Number(formData.exit_price);
                payload.profit_loss = Number(formData.profit_loss);
            } else {
                delete payload.close_time;
                delete payload.exit_price;
                delete payload.profit_loss;
                delete payload.close_reason;
            }

            if (editingTradeId) {
                const {
                    account_id,
                    strategy_id,
                    instrument_id,
                    session_id,
                    trade_type,
                    open_time,
                    ...updatePayload
                } = payload;

                await updateTrade(editingTradeId, updatePayload);
                alert("Trade updated successfully!");
            } else {
                await createTrade(payload);
                alert("Trade created successfully!");
            }

            setShowForm(false);
            setEditingTradeId(null);
            setFormData({
                account_id: "",
                strategy_id: "",
                instrument_id: "",
                session_id: "",
                trade_type: "BUY",
                status: "OPEN",
                open_time: "",
                entry_price: "",
                position_size: "",
                stop_loss: "",
                take_profit: "",
                close_time: "",
                exit_price: "",
                profit_loss: "",
                close_reason: ""
            });

            const response = await getAllTrades();
            setTrades(response.data || []);

        } catch (error) {
            console.error("Error creating trade:", error);
            alert(error.response?.data?.message || "Failed to create trade.");
        }
    };

    const handleDelete = async (tradeId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this trade?"
        );

        if (!confirmed) return;

        try {
            await deleteTrade(tradeId);

            alert("Trade deleted successfully!");

            const response = await getAllTrades();
            setTrades(response.data || []);

        } catch (error) {
            console.error("Error deleting trade:", error);
            alert(error.response?.data?.message || "Failed to delete trade.");
        }
    };

    return (
        <div className="trades-page">
            <div className="page-header">
                <div>
                    <h1>Trades</h1>
                    <p>Manage and review your trading activity.</p>
                </div>

                <button 
                    className="add-trade-btn"
                    onClick={() => setShowForm(true)}
                >
                    <Plus size={18} />
                    Add trade
                </button>
            </div>

            {showForm && (
                <form 
                    className="analytics-card trade-form-card"
                    onSubmit={handleSubmit}
                >
                    <div className="section-header">
                        <h2>{editingTradeId ? "Edit Trade" : "Add New Trade"}</h2>
                    </div>

                    <div className="trade-form-grid">

                        <div className="form-group">
                            <label>Trading Account</label>
                            <select 
                                name="account_id" 
                                value={formData.account_id} 
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select Account</option>
                                {accounts.map((account) => (
                                    <option key={account.account_id} value={account.account_id}>
                                        {account.account_name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Strategy</label>
                            <select 
                                name="strategy_id" 
                                value={formData.strategy_id} 
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select Strategy</option>
                                {strategies.map((strategy) => (
                                    <option key={strategy.strategy_id} value={strategy.strategy_id}>
                                        {strategy.strategy_name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Instrument</label>
                            <select 
                                name="instrument_id" 
                                value={formData.instrument_id} 
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select Instrument</option>
                                {instruments.map((instrument) => (
                                    <option key={instrument.instrument_id} value={instrument.instrument_id}>
                                        {instrument.symbol}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Trading Session</label>
                            <select 
                                name="session_id" 
                                value={formData.session_id} 
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select Session</option>
                                {sessions.map((session) => (
                                    <option key={session.session_id} value={session.session_id}>
                                        {session.session_name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Trade Type</label>
                            <select 
                                name="trade_type" 
                                value={formData.trade_type} 
                                onChange={handleChange}
                                required
                            >
                                <option value="BUY">BUY</option>
                                <option value="SELL">SELL</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Status</label>
                            <select 
                                name="status" 
                                value={formData.status} 
                                onChange={handleChange}
                                required
                            >
                                <option value="OPEN">OPEN</option>
                                <option value="CLOSED">CLOSED</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Open Date & Time</label>
                            <input 
                                type="datetime-local" 
                                name="open_time" 
                                value={formData.open_time} 
                                onChange={handleChange}
                                required 
                            />
                        </div>

                        <div className="form-group">
                            <label>Entry Price</label>
                            <input 
                                type="number" 
                                step="any" 
                                name="entry_price" 
                                value={formData.entry_price} 
                                onChange={handleChange} 
                                placeholder="e.g. 1.16500"
                                required 
                            />
                        </div>

                        <div className="form-group">
                            <label>Position Size</label>
                            <input 
                                type="number" 
                                step="any" 
                                name="position_size" 
                                value={formData.position_size} 
                                onChange={handleChange} 
                                placeholder="e.g. 0.10" 
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Stop Loss (Optional)</label>
                            <input type="number" step="any" name="stop_loss" value={formData.stop_loss} onChange={handleChange} />
                        </div>

                        <div className="form-group">
                            <label>Take Profit (Optional)</label>
                            <input type="number" step="any" name="take_profit" value={formData.take_profit} onChange={handleChange} />
                        </div>

                    </div>

                    {formData.status === "CLOSED" && (
                        <div className="trade-form-grid closing-fields">
                            <div className="form-group">
                                <label>Close Date & Time</label>
                                <input
                                    type="datetime-local"
                                    name="close_time"
                                    value={formData.close_time}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="form-group">
                                <label>Exit Price</label>
                                <input
                                    type="number"
                                    step="any"
                                    name="exit_price"
                                    value={formData.exit_price}
                                    onChange={handleChange}
                                    placeholder="e.g. 1.16700"
                                />
                            </div>

                            <div className="form-group">
                                <label>Profit / Loss</label>
                                <input
                                    type="number"
                                    step="any"
                                    name="profit_loss"
                                    value={formData.profit_loss}
                                    onChange={handleChange}
                                    placeholder="e.g. 25.00 or -20.00"
                                />
                            </div>

                            <div className="form-group">
                                <label>Close Reason</label>
                                <select
                                    name="close_reason"
                                    value={formData.close_reason}
                                    onChange={handleChange}
                                >
                                    <option value="">Select Close Reason</option>
                                    <option value="TAKE_PROFIT">Take Profit</option>
                                    <option value="STOP_LOSS">Stop Loss</option>
                                    <option value="MANUAL">Manual</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>
                        </div>
                    )}

                    <div className="form-actions">
                        <button 
                            type="button" 
                            className="close-form-btn" 
                            onClick={() => {
                                setShowForm(false);
                                setEditingTradeId(null);
                            }}
                        >
                            Cancel
                        </button>

                        <button type="submit" className="add-trade-btn">
                            {editingTradeId ? "Update Trade": "Save Trade"}
                        </button>
                    </div>
                </form>
            )}

            {loading && <p>Loading trades...</p>}
            {error && <p>{error}</p>}

            {!loading && !error && (
                <div className="analytics-card">
                    <div className="section-header">
                        <h2>All Trades</h2>
                        <span>{trades.length} trades</span>
                    </div>

                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Instrument</th>
                                    <th>Type</th>
                                    <th>Entry Price</th>
                                    <th>Exit Price</th>
                                    <th>Profit / Loss</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {trades.map((trade) => (
                                    <tr key={trade.trade_id}>
                                        <td>{trade.trade_id}</td>
                                        <td>{trade.symbol}</td>
                                        <td>
                                            <span className={`trade-type ${trade.trade_type.toLowerCase()}`}>
                                                {trade.trade_type}
                                            </span>
                                        </td>
                                        <td>{trade.entry_price}</td>
                                        <td>{trade.exit_price ?? "-"}</td>
                                        <td className={
                                            Number(trade.profit_loss) > 0
                                                ? "positive"
                                                : Number (trade.profit_loss) < 0
                                                ? "negative"
                                                : ""
                                        }>
                                            {trade.profit_loss !== null
                                                ? Number(trade.profit_loss).toFixed(2)
                                                : ""
                                            }
                                        </td>
                                        <td>
                                            <span className={`trade-status ${trade.status.toLowerCase()}`}>
                                                {trade.status}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                className="edit-trade-btn"
                                                onClick={() => handleEdit(trade)}
                                            >
                                                Edit
                                            </button>
                                            <button 
                                                className="delete-trade-btn"
                                                onClick={() => handleDelete(trade.trade_id)}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Trades;