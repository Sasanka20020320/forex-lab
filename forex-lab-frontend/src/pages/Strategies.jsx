import { useEffect, useState } from "react";
import {
    getAllStrategies,
    createStrategy,
    updateStrategy,
    deleteStrategy
} from "../services/strategyService";
import { Plus } from "lucide-react";
import "../styles/strategies.css";

const Strategies = () => {
    const [strategies, setStrategies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingStrategyId, setEditingStrategyId] = useState(null);

    const [formData, setFormData] = useState({
        strategy_name: "",
        description: ""
    });

    const fetchStrategies = async () => {
        try {
            const response = await getAllStrategies();
            setStrategies(response.data || []);
        } catch (error) {
            console.error("Error fetching strategies:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStrategies();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const resetForm = () => {
        setFormData({
            strategy_name: "",
            description: ""
        });
        setEditingStrategyId(null);
        setShowForm(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const payload = {
                user_id: 1,
                strategy_name: formData.strategy_name,
                description: formData.description
            };

            console.log("Strategy payload:", payload);

            if (editingStrategyId) {
                await updateStrategy(editingStrategyId, payload);
                alert("Strategy updated successfully!");
            } else {
                await createStrategy(payload);
                alert("Strategy created successfully!");
            }

            resetForm();
            await fetchStrategies();
        } catch (error) {
            console.error("Error saving strategy:", error);
            alert(error.response?.data?.message || "Failed to save strategy.");
        }
    };

    const handleEdit = (strategy) => {
        setEditingStrategyId(strategy.strategy_id);
        setFormData({
            strategy_name: strategy.strategy_name,
            description: strategy.description || ""
        });
        setShowForm(true);
    };

    const handleDelete = async (strategyId) => {
        if (!window.confirm("Are you sure you want to delete this strategy?")) {
            return;
        }

        try {
            await deleteStrategy(strategyId);
            alert("Strategy deleted successfully!");
            await fetchStrategies();
        } catch (error) {
            console.error("Error deleting strategy:", error);
            alert(error.response?.data?.message || "Failed to delete strategy.");
        }
    };

    if (loading) {
        return <div className="page-container">Loading strategies...</div>;
    }

    return (
        <div className="strategies-page">
            <div className="page-header">
                <div>
                    <h1>Strategies</h1>
                    <p>Manage your trading strategies</p>
                </div>

                <button
                    className="add-strategy-btn"
                    onClick={() => setShowForm(true)}
                >
                    <Plus size={18} />
                    Add Strategy
                </button>
            </div>

            {showForm && (
                <form className="strategy-form" onSubmit={handleSubmit}>
                    <h2>
                        {editingStrategyId ? "Edit Strategy" : "Add New Strategy"}
                    </h2>

                    <div className="form-group">
                        <label>Strategy Name</label>
                        <input
                            type="text"
                            name="strategy_name"
                            value={formData.strategy_name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows="4"
                        />
                    </div>

                    <div className="form-actions">
                        <button type="submit" className="save-strategy-btn">
                            {editingStrategyId ? "Update Strategy" : "Save Strategy"}
                        </button>

                        <button
                            type="button"
                            className="cancel-strategy-btn"
                            onClick={resetForm}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            <div className="strategies-table-container">
                <table className="strategies-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Strategy Name</th>
                            <th>Description</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {strategies.length === 0 ? (
                            <tr>
                                <td colSpan="4">No strategies found.</td>
                            </tr>
                        ) : (
                            strategies.map((strategy) => (
                                <tr key={strategy.strategy_id}>
                                    <td>{strategy.strategy_id}</td>
                                    <td>{strategy.strategy_name}</td>
                                    <td>{strategy.description || "-"}</td>
                                    <td>
                                        <button
                                            className="edit-strategy-btn"
                                            onClick={() => handleEdit(strategy)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="delete-strategy-btn"
                                            onClick={() => handleDelete(strategy.strategy_id)}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Strategies;