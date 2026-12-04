import { useEffect, useState } from "react";
import {
    getAllSessions,
    createSession,
    updateSession,
    deleteSession
} from "../services/sessionService";
import { Plus } from "lucide-react";
import "../styles/sessions.css";

const Sessions = () => {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingSessionId, setEditingSessionId] = useState(null);

    const [formData, setFormData] = useState({
        session_name: "",
        start_time: "",
        end_time: ""
    });

    const fetchSessions = async () => {
        try {
            const response = await getAllSessions();
            setSessions(response.data || []);
        } catch (error) {
            console.error("Error fetching sessions:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSessions();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const resetForm = () => {
        setFormData({
            session_name: "",
            start_time: "",
            end_time: ""
        });
        setEditingSessionId(null);
        setShowForm(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const payload = {
                ...formData,
                start_time: `${formData.start_time}:00`,
                end_time: `${formData.end_time}:00`
            };
            if (editingSessionId) {
                await updateSession(editingSessionId, formData);
                alert("Trading session updated successfully!");
            } else {
                await createSession(formData);
                alert("Trading session created successfully!");
            }

            resetForm();
            await fetchSessions();
        } catch (error) {
            console.error("Error saving session:", error);
            alert(error.response?.data?.message || "Failed to save trading session.");
        }
    };

    const handleEdit = (session) => {
        setEditingSessionId(session.session_id);
        setFormData({
            session_name: session.session_name,
            start_time: session.start_time,
            end_time: session.end_time
        });
        setShowForm(true);
    };

    const handleDelete = async (sessionId) => {
        if (!window.confirm("Are you sure you want to delete this trading session?")) {
            return;
        }

        try {
            await deleteSession(sessionId);
            alert("Trading session deleted successfully!");
            await fetchSessions();
        } catch (error) {
            console.error("Error deleting session:", error);
            alert(error.response?.data?.message || "Failed to delete trading session.");
        }
    };

    if (loading) {
        return <div className="page-container">Loading trading sessions...</div>;
    }

    return (
        <div className="sessions-page">
            <div className="page-header">
                <div>
                    <h1>Trading Sessions</h1>
                    <p>Manage your trading sessions</p>
                </div>

                <button
                    className="add-session-btn"
                    onClick={() => setShowForm(true)}
                >
                    <Plus size={18} />
                    Add Session
                </button>
            </div>

            {showForm && (
                <form className="session-form" onSubmit={handleSubmit}>
                    <h2>
                        {editingSessionId ? "Edit Trading Session" : "Add New Trading Session"}
                    </h2>

                    <div className="form-group">
                        <label>Session Name</label>
                        <input
                            type="text"
                            name="session_name"
                            value={formData.session_name}
                            onChange={handleChange}
                            placeholder="e.g. London"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Start Time</label>
                        <input
                            type="text"
                            name="start_time"
                            value={formData.start_time}
                            onChange={handleChange}
                            placeholder="HH:MM (e.g. 20:00)"
                            pattern="([01][0-9]|2[0-3]):[0-5][0-9]"
                            maxLength="5"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>End Time</label>
                        <input
                            type="text"
                            name="end_time"
                            value={formData.end_time}
                            onChange={handleChange}
                            placeholder="HH:MM (e.g. 00:00)"
                            pattern="([01][0-9]|2[0-3]):[0-5][0-9]"
                            maxLength="5"
                            required
                        />
                    </div>

                    <div className="form-actions">
                        <button type="submit" className="save-session-btn">
                            {editingSessionId ? "Update Session" : "Save Session"}
                        </button>

                        <button
                            type="button"
                            className="cancel-session-btn"
                            onClick={resetForm}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            <div className="sessions-table-container">
                <table className="sessions-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Session Name</th>
                            <th>Start Time</th>
                            <th>End Time</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {sessions.length === 0 ? (
                            <tr>
                                <td colSpan="5">No trading sessions found.</td>
                            </tr>
                        ) : (
                            sessions.map((session) => (
                                <tr key={session.session_id}>
                                    <td>{session.session_id}</td>
                                    <td>{session.session_name}</td>
                                    <td>{String(session.start_time).slice(0, 5)}</td>
                                    <td>{String(session.end_time).slice(0, 5)}</td>
                                    <td>
                                        <button
                                            className="edit-session-btn"
                                            onClick={() => handleEdit(session)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="delete-session-btn"
                                            onClick={() => handleDelete(session.session_id)}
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

export default Sessions;