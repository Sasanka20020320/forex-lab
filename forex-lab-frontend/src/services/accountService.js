import api from "./api";

// Get all trading accounts
export const getAllAccounts = async () => {
    const response = await api.get("/accounts");
    return response.data;
};