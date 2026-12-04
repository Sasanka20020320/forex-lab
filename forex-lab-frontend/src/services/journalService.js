import api from "./api";

// Get all journal notes
export const getAllNotes = async () => {
    const response = await api.get("/trade-notes");
    return response.data;
};

// Get a journal note by ID
export const getNoteById = async (noteId) => {
    const response = await api.get(`/trade-notes/${noteId}`);
    return response.data;
};

// Create a journal note
export const createNote = async (noteData) => {
    const response = await api.post("/trade-notes", noteData);
    return response.data;
};

// Update a journal note
export const updateNote = async (noteId, noteData) => {
    const response = await api.put(`/trade-notes/${noteId}`, noteData);
    return response.data;
};

// Delete a journal note
export const deleteNote = async (noteId) => {
    const response = await api.delete(`/trade-notes/${noteId}`);
    return response.data;
};