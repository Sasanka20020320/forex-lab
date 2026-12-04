
import api from "./api";

// Get tags assigned to a trade
export const getTradeTags = async (tradeId) => {
    const response = await api.get(`/trade-tags/trade/${tradeId}`);
    return response.data;
};

// Assign a tag to a trade
export const assignTagToTrade = async (tradeId, tagId) => {
    const response = await api.post("/trade-tags", {
        trade_id: tradeId,
        tag_id: tagId
    });
    return response.data;
};

// Remove a tag from a trade
export const removeTagFromTrade = async (tradeId, tagId) => {
    const response = await api.delete(`/trade-tags/${tradeId}/${tagId}`);
    return response.data;
};