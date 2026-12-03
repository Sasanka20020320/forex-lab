import api from "./api";

// Get all trading accounts
export const getAllAccounts = async () => {
    const response = await api.get("/accounts");
    return response.data;
};

// Create a new account
export const createAccount = async (accountData) => {
    const response = await api.post("/accounts", accountData);
    return response.data;
};

// Delete an account
export const deleteAccount = async (accountId) => {
    const response = await api.delete(`/accounts/${accountId}`);
    return response.data;
};

// Update an account
export const updateAccount = async (accountId, accountData) => {
    const response = await api.put(`/accounts/${accountId}`, accountData);
    return response.data;
};