import api from "./api";

// Get all instruments
export const getAllInstruments = async () => {
    const response = await api.get("/instruments");
    return response.data;
};

// Create a new instrument
export const createInstrument = async (instrumentData) => {
    const response = await api.post("/instruments", instrumentData);
    return response.data;
};

// Update an instrument
export const updateInstrument = async (instrumentId, instrumentData) => {
    const response = await api.put(`/instruments/${instrumentId}`, instrumentData);
    return response.data;
};

// Delete an instrument
export const deleteInstrument = async (instrumentId) => {
    const response = await api.delete(`/instruments/${instrumentId}`);
    return response.data;
};