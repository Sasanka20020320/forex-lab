
import { useEffect, useState } from "react";
import { Pencil, Trash2, Plus, X } from "lucide-react";
import {
    getAllTags,
    createTag,
    updateTag,
    deleteTag
} from "../services/tagService";
import "../styles/tags.css";

function Tags() {
    const [tags, setTags] = useState([]);
    const [tagName, setTagName] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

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

    useEffect(() => {
        fetchTags();
    }, []);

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
