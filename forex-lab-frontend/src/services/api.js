import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:5000/api",
    headers: {
        "Content-Type": "application/json",
    },
});

// Test backend connection
export const checkBackendConnection = async () => {
    try {
        const response = await api.get("/health");
        return response.data;
    } catch (error) {
        console.error("Backend connection failed:", error);
        throw error;
    }
};

export default api;