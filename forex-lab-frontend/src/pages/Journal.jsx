import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";

import {
    getAllNotes,
    createNote,
    updateNote,
    deleteNote,
} from "../services/journalService";

import { getAllTrades } from "../services/tradeService";

import "../styles/journal.css";

const Journal = () => {
    const [notes, setNotes] = useState([]);
    const [trades, setTrades] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingNoteId, setEditingNoteId] = useState(null);

    const [formData, setFormData] = useState({
        trade_id: "",
        title: "",
        note_description: "",
    });

    const [selectedNote, setSelectedNote] = useState(null);

    // Load journal notes and trades
    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [notesResponse, tradesResponse] = await Promise.all([
                getAllNotes(),
                getAllTrades(),
            ]);

            setNotes(notesResponse.data || []);
            setTrades(tradesResponse.data || []);
        } catch (err) {
            console.error("Error loading journal:", err);
            setError("Failed to load journal data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Handle form input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Reset the form
    const resetForm = () => {
        setFormData({
            trade_id: "",
            title: "",
            note_description: "",
        });

        setEditingNoteId(null);
        setShowForm(false);
    };

    // Open the form for creating a note
    const handleAddNote = () => {
        resetForm();
        setShowForm(true);
    };

    // Open the form for editing a note
    const handleEdit = (note) => {
        setFormData({
            trade_id: String(note.trade_id),
            title: note.title,
            note_description: note.note_description || "",
        });

        setEditingNoteId(note.note_id);
        setShowForm(true);
    };

    // Create or update a journal note
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const payload = {
                title: formData.title.trim(),
                note_description: formData.note_description.trim(),
            };

            if (editingNoteId) {
                await updateNote(editingNoteId, payload);
            } else {
                await createNote({
                    ...payload,
                    trade_id: Number(formData.trade_id),
                });
            }

            resetForm();
            await fetchData();
        } catch (err) {
            console.error("Error saving journal note:", err);

            setError(
                err.response?.data?.message ||
                "Failed to save the journal note."
            );
        }
    };

    // Delete a journal note
    const handleDelete = async (noteId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this journal note?"
        );

        if (!confirmed) return;

        try {
            await deleteNote(noteId);
            await fetchData();
        } catch (err) {
            console.error("Error deleting journal note:", err);

            setError(
                err.response?.data?.message ||
                "Failed to delete the journal note."
            );
        }
    };

    // Format the created date
    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleString();
    };

    return (
        <div className="journal-page">
            <div className="page-header">
                <div>
                    <h1>Trading Journal</h1>
                    <p>Record and review your trading thoughts and analysis.</p>
                </div>

                <button
                    className="add-journal-btn"
                    onClick={handleAddNote}
                >
                    <Plus size={18} />
                    Add Journal Entry
                </button>
            </div>

            {error && (
                <div className="journal-error">
                    {error}
                </div>
            )}

            {showForm && (
                <form className="journal-form" onSubmit={handleSubmit}>
                    <div className="journal-form-header">
                        <h2>
                            {editingNoteId
                                ? "Edit Journal Entry"
                                : "New Journal Entry"}
                        </h2>

                        <button
                            type="button"
                            className="close-journal-btn"
                            onClick={resetForm}
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {!editingNoteId && (
                        <div className="form-group">
                            <label htmlFor="trade_id">Related Trade</label>

                            <select
                                id="trade_id"
                                name="trade_id"
                                value={formData.trade_id}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select a trade</option>

                                {trades.map((trade) => (
                                    <option
                                        key={trade.trade_id}
                                        value={trade.trade_id}
                                    >
                                        #{trade.trade_id} - {trade.symbol} -{" "}
                                        {trade.trade_type} ({trade.status})
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div className="form-group">
                        <label htmlFor="title">Title</label>

                        <input
                            id="title"
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            maxLength={100}
                            placeholder="Enter a journal title"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="note_description">Description</label>

                        <textarea
                            id="note_description"
                            name="note_description"
                            value={formData.note_description}
                            onChange={handleChange}
                            placeholder="Write your trade analysis, observations, or lessons..."
                            rows={5}
                        />
                    </div>

                    <div className="journal-form-actions">
                        <button
                            type="button"
                            className="cancel-journal-btn"
                            onClick={resetForm}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="save-journal-btn"
                        >
                            {editingNoteId ? "Update Entry" : "Save Entry"}
                        </button>
                    </div>
                </form>
            )}

            <div className="journal-table-container">
                {loading ? (
                    <p className="journal-message">Loading journal entries...</p>
                ) : notes.length === 0 ? (
                    <p className="journal-message">
                        No journal entries found. Add your first entry.
                    </p>
                ) : (
                    <table className="journal-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Trade</th>
                                <th>Title</th>
                                <th>Description</th>
                                <th>Created At</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {notes.map((note) => (
                                <tr 
                                    key={note.note_id}
                                    className={
                                        note.status === "OPEN"
                                            ? "journal-row-open"
                                            : Number(note.profit_loss) > 0
                                                ? "journal-row-win"
                                                : Number(note.profit_loss) < 0
                                                    ? "journal-row-loss"
                                                    : ""
                                    }
                                >
                                    <td>{note.note_id}</td>

                                    <td>
                                        #{note.trade_id} - {note.symbol}
                                    </td>

                                    <td>{note.title}</td>

                                    <td className="journal-description">
                                        {note.note_description ? (
                                            <>
                                                {note.note_description.length > 100
                                                    ? `${note.note_description.substring(0, 100)}...`
                                                    : note.note_description}

                                                {note.note_description.length > 100 && (
                                                    <button
                                                        type="button"
                                                        className="read-more-btn"
                                                        onClick={() => setSelectedNote(note)}
                                                    >
                                                        Read More
                                                    </button>
                                                )}
                                            </>
                                        ) : (
                                            "-"
                                        )}
                                    </td>

                                    <td>{formatDate(note.created_at)}</td>

                                    <td className="journal-actions">
                                        <button
                                            className="edit-journal-btn"
                                            onClick={() => handleEdit(note)}
                                            title="Edit entry"
                                        >
                                            <Pencil size={16} />
                                        </button>

                                        <button
                                            className="delete-journal-btn"
                                            onClick={() =>
                                                handleDelete(note.note_id)
                                            }
                                            title="Delete entry"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {selectedNote && (
                <div
                    className="journal-modal-overlay"
                    onClick={() => setSelectedNote(null)}
                >
                    <div
                        className="journal-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="journal-modal-header">
                            <h2>{selectedNote.title}</h2>

                            <button
                                type="button"
                                onClick={() => setSelectedNote(null)}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <p className="journal-modal-trade">
                            Trade #{selectedNote.trade_id} - {selectedNote.symbol}
                        </p>

                        <div className="journal-modal-description">
                            {selectedNote.note_description}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Journal;