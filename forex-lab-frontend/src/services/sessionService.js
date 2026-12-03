import api from "./api";

// Get all trading sessions
export const getAllSessions = async () => {
    const response = await api.get("/trading-sessions");
    return response.data;
};