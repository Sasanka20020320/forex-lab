import api from "./api";

// Get all strategies
export const getAllStrategies = async () => {
    const response = await api.get("/strategies");
    return response.data;
};

// Create a new strategy
export const createStrategy = async (strategyData) => {
    const response = await api.post("/strategies", strategyData);
    return response.data;
};

// Update a strategy
export const updateStrategy = async (strategyId, strategyData) => {
    const response = await api.put(`/strategies/${strategyId}`, strategyData);
    return response.data;
};

// Delete a strategy
export const deleteStrategy = async (strategyId) => {
    const response = await api.delete(`/strategies/${strategyId}`);
    return response.data;
};