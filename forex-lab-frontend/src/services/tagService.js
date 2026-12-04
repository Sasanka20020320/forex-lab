import api from "./api";

// Get all tags
export const getAllTags = async () => {
    const response = await api.get("/tags");
    return response.data;
};

// Get a single tag
export const getTagById = async (tagId) => {
    const response = await api.get(`/tags/${tagId}`);
    return response.data;
};

// Create a tag
export const createTag = async (tagData) => {
    const response = await api.post("/tags", tagData);
    return response.data;
};

// Update a tag
export const updateTag = async (tagId, tagData) => {
    const response = await api.put(`/tags/${tagId}`, tagData);
    return response.data;
};

// Delete a tag
export const deleteTag = async (tagId) => {
    const response = await api.delete(`/tags/${tagId}`);
    return response.data;
};