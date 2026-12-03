import api from "./api";

// Get dashboard summary
export const getDashboardSummary = async () => {
    const response = await api.get("/dashboard/summary");
    return response.data;
};

// Get detailed trading statistics
export const getTradeStatistics = async () => {
    const response = await api.get("/dashboard/trade-statistics");
    return response.data;
};

// Get monthly profit/loss
export const getMonthlyProfitLoss = async () => {
    const response = await api.get("/dashboard/monthly-profit-loss");
    return response.data;
};

// Get instrument performance
export const getInstrumentPerformance = async () => {
    const response = await api.get("/dashboard/instrument-performance");
    return response.data;
};

// Get session performance
export const getSessionPerformance = async () => {
    const response = await api.get("/dashboard/session-performance");
    return response.data;
};