import api from "./api";

// Get all trading sessions
export const getAllSessions = async () => {
    const response = await api.get("/trading-sessions");
    return response.data;
};

// Create a trading session
export const createSession = async (sessionData) => {
    const response = await api.post("/trading-sessions", sessionData);
    return response.data;
};

// Update a trading session
export const updateSession = async (sessionId, sessionData) => {
    const response = await api.put(`/trading-sessions/${sessionId}`, sessionData);
    return response.data;
};

// Delete a trading session
export const deleteSession = async (sessionId) => {
    const response = await api.delete(`/trading-sessions/${sessionId}`);
    return response.data;
};