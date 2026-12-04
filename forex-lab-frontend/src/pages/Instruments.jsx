import { useEffect, useState } from "react";
import {
    getAllInstruments,
    createInstrument,
    updateInstrument,
    deleteInstrument
} from "../services/instrumentService";
import { Plus } from "lucide-react";
import "../styles/instruments.css";

const Instruments = () => {
    const [instruments, setInstruments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingInstrumentId, setEditingInstrumentId] = useState(null);

    const [formData, setFormData] = useState({
        symbol: "",
        instrument_name: "",
        asset_type: "Forex",
        base_currency: "",
        quote_currency: ""
    });

    const fetchInstruments = async () => {
        try {
            const response = await getAllInstruments();
            setInstruments(response.data || []);
        } catch (error) {
            console.error("Error fetching instruments:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInstruments();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const resetForm = () => {
        setFormData({
            symbol: "",
            instrument_name: "",
            asset_type: "Forex",
            base_currency: "",
            quote_currency: ""
        });
        setEditingInstrumentId(null);
        setShowForm(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const payload = {
                symbol: formData.symbol,
                instrument_name: formData.instrument_name,
                asset_type: formData.asset_type,
                base_currency: formData.base_currency,
                quote_currency: formData.quote_currency
            };

            if (editingInstrumentId) {
                await updateInstrument(editingInstrumentId, payload);
                alert("Instrument updated successfully!");
            } else {
                await createInstrument(payload);
                alert("Instrument created successfully!");
            }

            resetForm();
            await fetchInstruments();
        } catch (error) {
            console.error("Error saving instrument:", error);
            alert(error.response?.data?.message || "Failed to save instrument.");
        }
    };

    const handleEdit = (instrument) => {
        setEditingInstrumentId(instrument.instrument_id);
        setFormData({
            symbol: instrument.symbol,
            instrument_name: instrument.instrument_name,
            asset_type: instrument.asset_type,
            base_currency: instrument.base_currency,
            quote_currency: instrument.quote_currency
        });
        setShowForm(true);
    };

    const handleDelete = async (instrumentId) => {
        if (!window.confirm("Are you sure you want to delete this instrument?")) {
            return;
        }

        try {
            await deleteInstrument(instrumentId);
            alert("Instrument deleted successfully!");
            await fetchInstruments();
        } catch (error) {
            console.error("Error deleting instrument:", error);
            alert(error.response?.data?.message || "Failed to delete instrument.");
        }
    };

    if (loading) {
        return <div className="page-container">Loading instruments...</div>;
    }

    return (
        <div className="instruments-page">
            <div className="page-header">
                <div>
                    <h1>Instruments</h1>
                    <p>Manage your trading instruments</p>
                </div>

                <button
                    className="add-instrument-btn"
                    onClick={() => setShowForm(true)}
                >
                    <Plus size={18} />
                    Add Instrument
                </button>
            </div>

            {showForm && (
                <form className="instrument-form" onSubmit={handleSubmit}>
                    <h2>
                        {editingInstrumentId ? "Edit Instrument" : "Add New Instrument"}
                    </h2>

                    <div className="form-group">
                        <label>Symbol</label>
                        <input
                            type="text"
                            name="symbol"
                            value={formData.symbol}
                            onChange={handleChange}
                            placeholder="e.g. EURUSD"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Instrument Name</label>
                        <input
                            type="text"
                            name="instrument_name"
                            value={formData.instrument_name}
                            onChange={handleChange}
                            placeholder="e.g. Euro / US Dollar"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Asset Type</label>
                        <select
                            name="asset_type"
                            value={formData.asset_type}
                            onChange={handleChange}
                            required
                        >
                            <option value="Forex">Forex</option>
                            <option value="Stock">Stock</option>
                            <option value="Cryptocurrency">Cryptocurrency</option>
                            <option value="Commodity">Commodity</option>
                            <option value="Index">Index</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Base Currency</label>
                        <input
                            type="text"
                            name="base_currency"
                            value={formData.base_currency}
                            onChange={handleChange}
                            placeholder="e.g. EUR"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Quote Currency</label>
                        <input
                            type="text"
                            name="quote_currency"
                            value={formData.quote_currency}
                            onChange={handleChange}
                            placeholder="e.g. USD"
                            required
                        />
                    </div>

                    <div className="form-actions">
                        <button type="submit" className="save-instrument-btn">
                            {editingInstrumentId ? "Update Instrument" : "Save Instrument"}
                        </button>

                        <button
                            type="button"
                            className="cancel-instrument-btn"
                            onClick={resetForm}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            <div className="instruments-table-container">
                <table className="instruments-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Symbol</th>
                            <th>Asset Type</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {instruments.length === 0 ? (
                            <tr>
                                <td colSpan="4">No instruments found.</td>
                            </tr>
                        ) : (
                            instruments.map((instrument) => (
                                <tr key={instrument.instrument_id}>
                                    <td>{instrument.instrument_id}</td>
                                    <td>{instrument.symbol}</td>
                                    <td>{instrument.asset_type}</td>
                                    <td>
                                        <button
                                            className="edit-instrument-btn"
                                            onClick={() => handleEdit(instrument)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="delete-instrument-btn"
                                            onClick={() => handleDelete(instrument.instrument_id)}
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

export default Instruments;