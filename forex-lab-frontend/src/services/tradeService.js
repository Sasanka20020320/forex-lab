import api from "./api";

// Get recent trades
export const getRecentTrades = async () => {
    const response = await api.get("/dashboard/recent-trades");
    return response.data;
}

// Get all trades
export const getAllTrades = async () => {
    const response = await api.get("/trades");
    return response.data;
};

// Create a new trade
export const createTrade = async (tradeData) => {
    const response = await api.post("/trades", tradeData);
    return response.data;
};

// Delete a trade
export const deleteTrade = async (tradeId) => {
    const response = await api.delete(`/trades/${tradeId}`);
    return response.data;
};

// Update an existing trade
export const updateTrade = async (tradeId, tradeData) => {
    const response = await api.put(`/trades/${tradeId}`, tradeData);
    return response.data;
};