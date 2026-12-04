import { useEffect, useState } from "react";
import { Pencil, Trash2, Plus, X } from "lucide-react";
import {
    getAllTags,
    createTag,
    updateTag,
    deleteTag
} from "../services/tagService";
import { getAllTrades } from "../services/tradeService";
import {
    getTradeTags,
    assignTagToTrade,
    removeTagFromTrade
} from "../services/tradeTagService";
import "../styles/tags.css";

function Tags() {
    const [tags, setTags] = useState([]);
    const [tagName, setTagName] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [trades, setTrades] = useState([]);
    const [selectedTradeId, setSelectedTradeId] = useState("");
    const [assignedTags, setAssignedTags] = useState([]);
    const [selectedTagId, setSelectedTagId] = useState("");
    const [assignmentLoading, setAssignmentLoading] = useState(false);

    const fetchTags = async () => {
        try {
            setLoading(true);
            const response = await getAllTags();
            setTags(response.data || []);
            setError("");
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load tags.");
        } finally {
            setLoading(false);
        }
    };

    const fetchTrades = async () => {
        try {
            const response = await getAllTrades();
            setTrades(response.data || []);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load trades.");
        }
    };

    const fetchAssignedTags = async (tradeId) => {
        if (!tradeId) {
            setAssignedTags([]);
            return;
        }

        try {
            const response = await getTradeTags(tradeId);
            setAssignedTags(response.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load assigned tags."
            );
        }
    };

    useEffect(() => {
        fetchTags();
        fetchTrades();
    }, []);

    useEffect(() => {
        fetchAssignedTags(selectedTradeId);
    }, [selectedTradeId]);

    const resetForm = () => {
        setTagName("");
        setEditingId(null);
        setShowForm(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!tagName.trim()) {
            setError("Tag name is required.");
            return;
        }

        try {
            if (editingId) {
                await updateTag(editingId, { tag_name: tagName.trim() });
                setMessage("Tag updated successfully.");
            } else {
                await createTag({ tag_name: tagName.trim() });
                setMessage("Tag created successfully.");
            }

            setError("");
            resetForm();
            await fetchTags();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to save tag.");
            setMessage("");
        }
    };

    const handleEdit = (tag) => {
        setTagName(tag.tag_name);
        setEditingId(tag.tag_id);
        setShowForm(true);
        setError("");
        setMessage("");
    };

    const handleDelete = async (tagId) => {
        if (!window.confirm("Are you sure you want to delete this tag?")) {
            return;
        }

        try {
            await deleteTag(tagId);
            setMessage("Tag deleted successfully.");
            setError("");
            await fetchTags();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to delete tag.");
            setMessage("");
        }
    };

    const handleAssignTag = async () => {
        if (!selectedTradeId || !selectedTagId) {
            setError("Please select both a trade and a tag.");
            return;
        }

        try {
            setAssignmentLoading(true);

            await assignTagToTrade(selectedTradeId, selectedTagId);

            setMessage("Tag assigned to trade successfully.");
            setError("");
            setSelectedTagId("");

            await fetchAssignedTags(selectedTradeId);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to assign tag."
            );
            setMessage("");
        } finally {
            setAssignmentLoading(false);
        }
    };

    const handleRemoveAssignedTag = async (tagId) => {
        if (!window.confirm("Remove this tag from the selected trade?")) {
            return;
        }

        try {
            await removeTagFromTrade(selectedTradeId, tagId);

            setMessage("Tag removed from trade successfully.");
            setError("");

            await fetchAssignedTags(selectedTradeId);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to remove tag."
            );
            setMessage("");
        }
    };

    return (
        <div className="tags-page">
            <div className="page-header">
                <div>
                    <h1>Tags</h1>
                    <p>Organize and categorize your trades with tags.</p>
                </div>

                <button
                    className="add-tags-btn"
                    onClick={() => {
                        resetForm();
                        setShowForm(true);
                        setError("");
                        setMessage("");
                    }}
                >
                    <Plus size={18} />
                    Add Tag
                </button>
            </div>

            {message && <div className="success-message">{message}</div>}
            {error && <div className="error-message">{error}</div>}

            {showForm && (
                <div className="tag-form-card">
                    <div className="tag-form-header">
                        <h2>{editingId ? "Edit Tag" : "Create Tag"}</h2>
                        <button className="close-tags-btn" onClick={resetForm}>
                            <X size={18} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <label htmlFor="tag_name">Tag Name</label>
                        <input
                            id="tag_name"
                            type="text"
                            value={tagName}
                            onChange={(e) => setTagName(e.target.value)}
                            placeholder="Enter tag name"
                            maxLength={50}
                        />

                        <div className="tag-form-actions">
                            <button type="button" className="cancel-tags-btn" onClick={resetForm}>
                                Cancel
                            </button>
                            <button type="submit" className="save-tags-btn">
                                {editingId ? "Update Tag" : "Create Tag"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="tag-assignment-card">
                <div className="section-header">
                    <div>
                        <h2>Trade Tag Assignment</h2>
                        <p>Manage tags assigned to individual trades.</p>
                    </div>
                </div>

                <div className="assignment-controls">
                    <div className="assignment-field">
                        <label htmlFor="trade-select">Select Trade</label>
                        <select
                            id="trade-select"
                            value={selectedTradeId}
                            onChange={(e) => {
                                setSelectedTradeId(e.target.value);
                                setMessage("");
                                setError("");
                            }}
                        >
                            <option value="">Choose a trade</option>

                            {trades.map((trade) => (
                                <option
                                    key={trade.trade_id}
                                    value={trade.trade_id}
                                >
                                    #{trade.trade_id} - {trade.symbol} ({trade.trade_type})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="assignment-field">
                        <label htmlFor="tag-select">Select Tag</label>
                        <select
                            id="tag-select"
                            value={selectedTagId}
                            onChange={(e) => setSelectedTagId(e.target.value)}
                        >
                            <option value="">Choose a tag</option>

                            {tags
                                .filter(
                                    (tag) =>
                                        !assignedTags.some(
                                            (assigned) =>
                                                assigned.tag_id === tag.tag_id
                                        )
                                )
                                .map((tag) => (
                                    <option
                                        key={tag.tag_id}
                                        value={tag.tag_id}
                                    >
                                        {tag.tag_name}
                                    </option>
                                ))}
                        </select>
                    </div>

                    <button
                        className="save-tags-btn"
                        onClick={handleAssignTag}
                        disabled={
                            !selectedTradeId ||
                            !selectedTagId ||
                            assignmentLoading
                        }
                    >
                        {assignmentLoading ? "Assigning..." : "Assign Tag"}
                    </button>
                </div>

                <div className="assigned-tags-section">
                    <h3>Assigned Tags</h3>

                    {!selectedTradeId ? (
                        <p className="table-message">
                             Select a trade to view its assigned tags.
                        </p>
                    ) : assignedTags.length === 0 ? (
                        <p className="table-message">
                            No tags assigned to this trade yet.
                        </p>
                    ) : (
                        <div className="assigned-tags-list">
                            {assignedTags.map((tag) => (
                                <div
                                    className="assigned-tag-item"
                                    key={tag.tag_id}
                                >
                                    <span className="tag-label">
                                        {tag.tag_name}
                                    </span>

                                    <button
                                        className="delete-button"
                                        onClick={() =>
                                            handleRemoveAssignedTag(tag.tag_id)
                                        }
                                        title="Remove tag from trade"
                                    >
                                        <Trash2 size={15} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="tags-table-card">
                <div className="section-header">
                    <h2>All Tags</h2>
                    <span>{tags.length} tags</span>
                </div>

                {loading ? (
                    <p className="table-message">Loading tags...</p>
                ) : tags.length === 0 ? (
                    <p className="table-message">No tags found. Create your first tag.</p>
                ) : (
                    <div className="table-container">
                        <table className="tags-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Tag Name</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tags.map((tag) => (
                                    <tr key={tag.tag_id}>
                                        <td>{tag.tag_id}</td>
                                        <td>
                                            <span className="tag-label">{tag.tag_name}</span>
                                        </td>
                                        <td>
                                            <div className="tags-actions">
                                                <button
                                                    className="edit-tags-btn"
                                                    onClick={() => handleEdit(tag)}
                                                    title="Edit tag"
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button
                                                    className="delete-tags-btn"
                                                    onClick={() => handleDelete(tag.tag_id)}
                                                    title="Delete tag"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Tags;
