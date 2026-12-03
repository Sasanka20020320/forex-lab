import { useEffect, useState } from "react";
import { getAllAccounts, createAccount, deleteAccount, updateAccount } from "../services/accountService";
import { Plus } from "lucide-react";
import "../styles/accounts.css";

const Accounts = () => {
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingAccountId, setEditingAccountId] = useState(null);

    const [formData, setFormData] = useState({
        account_name: "",
        initial_balance: "",
        currency: "USD"
    });

    useEffect(() => {
        const fetchAccounts = async () => {
            try {
                const response = await getAllAccounts();
                setAccounts(response.data || []);
            } catch (error) {
                console.error("Error fetching accounts:", error);
                setError("Failed to load accounts.");
            } finally {
                setLoading(false);
            }
        };

        fetchAccounts();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const payload = {
                user_id: 1,
                account_name: formData.account_name,
                initial_balance: Number(formData.initial_balance),
                currency: formData.currency
            };

            if (editingAccountId) {
                await updateAccount(editingAccountId, payload);
                alert("Account updated successfully!");
            } else {
                await createAccount(payload);
                alert("Account created successfully!");
            }

            setShowForm(false);
            setEditingAccountId(null);

            setFormData({
                account_name: "",
                initial_balance: "",
                currency: "USD"
            });

            const response = await getAllAccounts();
            setAccounts(response.data || []);

        } catch (error) {
            console.error("Error creating account:", error);
            alert(error.response?.data?.message || "Failed to create account.");
        }
    };

    const handleDelete = async (accountId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this account?"
        );

        if (!confirmed) return;

        try {
            await deleteAccount(accountId);

            alert("Account deleted successfully!");

            const response = await getAllAccounts();
            setAccounts(response.data || []);

        } catch (error) {
            console.error("Error deleting account:", error);
            alert(
                error.response?.data?.message || "Failed to delete account."
            );
        }
    };

    const handleEdit = (account) => {
        setEditingAccountId(account.account_id);

        setFormData({
            account_name: account.account_name,
            initial_balance: account.initial_balance,
            currency: account.currency
        });

        setShowForm(true);
    };

    return (
        <div className="accounts-page">
            <div className="page-header">
                <div>
                    <h1>Accounts</h1>
                    <p>Manage your trading accounts.</p>
                </div>

                <button
                    className="add-account-btn"
                    onClick={() => setShowForm(true)}
                >
                    <Plus size={18} />
                    Add Account
                </button>
            </div>

            {showForm && (
                <div className="analytics-card account-form-card">
                    <div className="section-header">
                        <h2>{editingAccountId ? "Edit Account" : "Add New Account"}</h2>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="account-form-grid">
                            <div className="form-group">
                                <label>Account Name</label>
                                <input
                                    type="text"
                                    name="account_name"
                                    value={formData.account_name}
                                    onChange={handleChange}
                                    placeholder="e.g. FTMO Challenge"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Initial Balance</label>
                                <input
                                    type="number"
                                    name="initial_balance"
                                    value={formData.initial_balance}
                                    onChange={handleChange}
                                    placeholder="5000"
                                    min="0.01"
                                    step="0.01"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Currency</label>
                                <select
                                    name="currency"
                                    value={formData.currency}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="USD">USD</option>
                                    <option value="EUR">EUR</option>
                                    <option value="GBP">GBP</option>
                                    <option value="LKR">LKR</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-actions">
                            <button
                                type="button"
                                className="close-form-btn"
                                onClick={() => {
                                    setShowForm(false);
                                    setEditingAccountId(null);
                                }}
                            >
                                Cancel
                            </button>

                            <button type="submit" className="add-account-btn">
                                {editingAccountId ? "Update Account" : "Save Account"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="analytics-card">
                <div className="section-header">
                    <h2>All Accounts</h2>
                    <span>{accounts.length} accounts</span>
                </div>

                {loading ? (
                    <p>Loading accounts...</p>
                ) : error ? (
                    <p>{error}</p>
                ) : (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Account Name</th>
                                    <th>Initial Balance</th>
                                    <th>Currency</th>
                                    <th>Created At</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {accounts.map((account) => (
                                    <tr key={account.account_id}>
                                        <td>{account.account_id}</td>
                                        <td>{account.account_name}</td>
                                        <td>
                                            {Number(account.initial_balance).toFixed(2)}
                                        </td>
                                        <td>{account.currency}</td>
                                        <td>
                                            {new Date(account.created_at).toLocaleDateString()}
                                        </td>
                                        <td>
                                            <button
                                                className="edit-account-btn"
                                                onClick={() => handleEdit(account)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                className="delete-account-btn"
                                                onClick={() => handleDelete(account.account_id)}
                                            >
                                                Delete
                                            </button>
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
};

export default Accounts;