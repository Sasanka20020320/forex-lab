import api from "./api";

// Get all trades
export const getRecentTrades = async () => {
    const response = await api.get("/dashboard/recent-trades");
    return response.data;
}