
import API from "./api";

const chatService = {
    getConversations: async () => {
        const response = await API.get("/chat/");
        return response.data;
    },

    createConversation: async (matchId) => {
        const response = await API.post("/chat/", {
            match_id: matchId,
        });
        return response.data;
    },

    getConversation: async (conversationId) => {
        const response = await API.get(`/chat/${conversationId}/`);
        return response.data;
    },

    getMessages: async (conversationId, page = 1) => {
        const response = await API.get(
            `/chat/${conversationId}/messages/`,
            {
                params: {
                    page,
                    page_size: 5,
                },
            }
        );
        return response.data;
    },

    sendMessage: async (conversationId, content) => {
        const response = await API.post(
            `/chat/${conversationId}/messages/`,
            { content }
        );
        return response.data;
    },

    markAsRead: async (conversationId) => {
        const response = await API.patch(
            `/chat/${conversationId}/read/`
        );
        return response.data;
    },
};

export default chatService;
