import api from "./api";

// Get all strategies
export const getAllStrategies = async () => {
    const response = await api.get("/strategies");
    return response.data;
};