import api from "./api";

// Get all instruments
export const getAllInstruments = async () => {
    const response = await api.get("/instruments");
    return response.data;
};