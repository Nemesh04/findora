
import {
    useState,
    useCallback,
    useRef,
    useEffect,
} from "react";

import chatService from "../../../services/chatServices";
import API from "../../../services/api";


// ========================================
// RESPONSE HELPERS
// ========================================

const getList = (response) => {

    if (Array.isArray(response)) {
        return response;
    }

    if (Array.isArray(response?.data)) {
        return response.data;
    }

    if (Array.isArray(response?.results)) {
        return response.results;
    }

    return [];
};


// ========================================
// GET MESSAGE FROM API RESPONSE
// ========================================

const getMessage = (response) => {

    if (response?.data?.id) {
        return response.data;
    }

    if (response?.id) {
        return response;
    }

    return null;
};


// ========================================
// MESSAGE DEDUPLICATION
// ========================================

const addUniqueMessage = (previous, newMessage) => {

    if (!newMessage?.id) {
        return previous;
    }

    const exists = previous.some(
        (message) =>
            String(message.id) === String(newMessage.id)
    );

    if (exists) {
        return previous;
    }

    return [...previous, newMessage];
};


// ========================================
// WEBSOCKET URL
// ========================================

const getWebSocketURL = (conversationId, token) => {

    const baseURL = API.defaults.baseURL;

    const url = new URL(
        baseURL,
        window.location.origin
    );

    const protocol =
        url.protocol === "https:" ? "wss:" : "ws:";

    return (
        `${protocol}//${url.host}` +
        `/ws/chat/${conversationId}/` +
        `?token=${encodeURIComponent(token)}`
    );
};


// ========================================
// CUSTOM CHAT HOOK
// ========================================

const useChat = () => {

    const [conversations, setConversations] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [messages, setMessages] = useState([]);

    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    const socketRef = useRef(null);
    const reconnectTimerRef = useRef(null);

    const selectedConversationRef = useRef(null);
    const mountedRef = useRef(true);


    // ========================================
    // CLOSE WEBSOCKET
    // ========================================

    const closeWebSocket = useCallback(() => {

        if (reconnectTimerRef.current) {

            clearTimeout(reconnectTimerRef.current);

            reconnectTimerRef.current = null;
        }

        if (socketRef.current) {

            const socket = socketRef.current;

            socketRef.current = null;

            socket.onopen = null;
            socket.onmessage = null;
            socket.onerror = null;
            socket.onclose = null;

            if (
                socket.readyState === WebSocket.OPEN ||
                socket.readyState === WebSocket.CONNECTING
            ) {

                socket.close();
            }
        }

    }, []);


    // ========================================
    // CONNECT WEBSOCKET
    // ========================================

    const connectWebSocket = useCallback((conversationId) => {

        const token = localStorage.getItem("access_token");

        if (!token || !conversationId) {
            return;
        }

        closeWebSocket();

        let socketURL;

        try {

            socketURL = getWebSocketURL(
                conversationId,
                token
            );

        } catch (err) {

            console.error(
                "Invalid WebSocket URL:",
                err
            );

            setError("Unable to connect to chat server.");

            return;
        }

        const socket = new WebSocket(socketURL);

        socketRef.current = socket;


        // ====================================
        // CONNECTION OPEN
        // ====================================

        socket.onopen = () => {

            if (socketRef.current !== socket) {
                return;
            }

            console.log(
                `Findora WebSocket connected: ${conversationId}`
            );
        };


        // ====================================
        // RECEIVE WEBSOCKET EVENTS
        // ====================================

        socket.onmessage = (event) => {

            try {

                const response = JSON.parse(event.data);


                // --------------------------------
                // NEW MESSAGE
                // --------------------------------

                if (response.type === "new_message") {

                    const incomingMessage =
                        response.data || response.message;

                    if (!incomingMessage?.id) {
                        return;
                    }

                    if (
                        String(incomingMessage.conversation) !==
                        String(conversationId)
                    ) {
                        return;
                    }

                    // Add message only once.
                    // REST and WebSocket can return same message.

                    setMessages((previous) =>
                        addUniqueMessage(
                            previous,
                            incomingMessage
                        )
                    );

                    setConversations((previous) =>
                        previous.map((conversation) => {

                            if (
                                String(conversation.id) !==
                                String(conversationId)
                            ) {
                                return conversation;
                            }

                            return {
                                ...conversation,
                                last_message: incomingMessage,
                                updated_at:
                                    incomingMessage.created_at ||
                                    conversation.updated_at,
                            };
                        })
                    );
                }


                // --------------------------------
                // MESSAGES READ / SEEN
                // --------------------------------

                if (response.type === "messages_read") {

                    const readerId = response.reader_id;

                    const eventConversationId =
                        response.conversation_id;

                    if (
                        String(eventConversationId) !==
                        String(conversationId)
                    ) {
                        return;
                    }

                    setMessages((previous) =>
                        previous.map((msg) => {

                            // Only messages from the other sender
                            // are marked as read by this reader.

                            if (
                                String(getSenderId(msg)) !==
                                String(readerId)
                            ) {
                                return {
                                    ...msg,
                                    is_read: true,
                                };
                            }

                            return msg;
                        })
                    );

                    setConversations((previous) =>
                        previous.map((conversation) => {

                            if (
                                String(conversation.id) !==
                                String(conversationId)
                            ) {
                                return conversation;
                            }

                            const lastMessage =
                                conversation.last_message;

                            if (
                                lastMessage &&
                                String(getSenderId(lastMessage)) !==
                                String(readerId)
                            ) {
                                return {
                                    ...conversation,
                                    last_message: {
                                        ...lastMessage,
                                        is_read: true,
                                    },
                                };
                            }

                            return conversation;
                        })
                    );
                }


                // --------------------------------
                // SERVER ERROR
                // --------------------------------

                if (response.type === "error") {

                    console.error(
                        "Findora Chat Error:",
                        response.message
                    );
                }

            } catch (err) {

                console.error(
                    "Invalid WebSocket message:",
                    err
                );
            }
        };


        // ====================================
        // WEBSOCKET ERROR
        // ====================================

        socket.onerror = (event) => {

            console.error(
                "Findora WebSocket connection error:",
                event
            );
        };


        // ====================================
        // AUTOMATIC RECONNECT
        // ====================================

        socket.onclose = (event) => {

            if (socketRef.current !== socket) {
                return;
            }

            socketRef.current = null;

            console.log(
                "Findora WebSocket disconnected:",
                event.code
            );

            if (
                mountedRef.current &&
                String(selectedConversationRef.current) ===
                String(conversationId)
            ) {

                reconnectTimerRef.current = setTimeout(() => {

                    if (
                        mountedRef.current &&
                        String(selectedConversationRef.current) ===
                        String(conversationId)
                    ) {

                        connectWebSocket(conversationId);
                    }

                }, 3000);
            }
        };

    }, [closeWebSocket]);


    // ========================================
    // LOAD CONVERSATIONS
    // ========================================

    const loadConversations = useCallback(async () => {

        try {

            setLoading(true);
            setError("");

            const response =
                await chatService.getConversations();

            const list = getList(response);

            if (mountedRef.current) {
                setConversations(list);
            }

            return list;

        } catch (err) {

            console.error(
                "Load Conversations Error:",
                err
            );

            if (mountedRef.current) {

                setError(
                    err.response?.data?.message ||
                    "Unable to load conversations."
                );
            }

            return [];

        } finally {

            if (mountedRef.current) {
                setLoading(false);
            }
        }

    }, []);


    // ========================================
    // LOAD MESSAGES
    // ========================================

    const loadMessages = useCallback(async (conversationId) => {

        if (!conversationId) {
            return;
        }

        try {

            setLoading(true);
            setError("");

            const response =
                await chatService.getMessages(
                    conversationId,
                    1
                );

            if (!mountedRef.current) {
                return;
            }

            // API returns newest messages first.
            // Reverse them for chronological display.

            const history = getList(response)
                .filter((msg) => {
                    const content =
                        msg?.content ?? msg?.text ?? "";

                    return (
                        typeof content === "string" &&
                        content.trim() !== ""
                    );
                })
                .reverse();

            setMessages(history);

            // Mark incoming messages as read.

            await chatService.markAsRead(conversationId);

        } catch (err) {

            console.error(
                "Load Messages Error:",
                err
            );

            if (mountedRef.current) {

                setError(
                    err.response?.data?.message ||
                    "Unable to load messages."
                );
            }

        } finally {

            if (mountedRef.current) {
                setLoading(false);
            }
        }

    }, []);


    // ========================================
    // SELECT CONVERSATION
    // ========================================

    const selectChat = useCallback(async (conversation) => {

        if (!conversation?.id) {
            return;
        }

        selectedConversationRef.current =
            conversation.id;

        closeWebSocket();

        setError("");
        setActiveChat(conversation);
        setMessages([]);

        await loadMessages(conversation.id);

        // Connect WebSocket after history is loaded.

        if (
            mountedRef.current &&
            String(selectedConversationRef.current) ===
            String(conversation.id)
        ) {

            connectWebSocket(conversation.id);
        }

    }, [
        closeWebSocket,
        loadMessages,
        connectWebSocket,
    ]);


    // ========================================
    // SEND MESSAGE
    // ========================================

    const sendMessage = useCallback(async (content) => {

        const messageContent =
            typeof content === "string"
                ? content.trim()
                : "";

        if (
            !activeChat?.id ||
            !messageContent
        ) {
            return false;
        }

        try {

            setSending(true);
            setError("");

            const response =
                await chatService.sendMessage(
                    activeChat.id,
                    messageContent
                );

            const newMessage = getMessage(response);

            if (!newMessage?.id) {

                throw new Error(
                    "Invalid message response from server."
                );
            }

            // Add REST response.
            // WebSocket duplicate will be ignored by ID.

            setMessages((previous) =>
                addUniqueMessage(
                    previous,
                    newMessage
                )
            );

            setConversations((previous) =>
                previous.map((conversation) => {

                    if (
                        String(conversation.id) !==
                        String(activeChat.id)
                    ) {
                        return conversation;
                    }

                    return {
                        ...conversation,
                        last_message: newMessage,
                        updated_at:
                            newMessage.created_at ||
                            conversation.updated_at,
                    };
                })
            );

            return true;

        } catch (err) {

            console.error(
                "Send Message Error:",
                err
            );

            setError(
                err.response?.data?.errors?.content?.[0] ||
                err.response?.data?.message ||
                err.message ||
                "Message could not be sent."
            );

            return false;

        } finally {

            setSending(false);
        }

    }, [activeChat]);


    // ========================================
    // CLEANUP
    // ========================================

    useEffect(() => {

        mountedRef.current = true;

        return () => {

            mountedRef.current = false;

            selectedConversationRef.current = null;

            closeWebSocket();
        };

    }, [closeWebSocket]);


    // ========================================
    // RETURN
    // ========================================

    return {

        conversations,
        activeChat,
        messages,

        loading,
        sending,
        error,

        loadConversations,
        loadMessages,
        selectChat,
        sendMessage,

        setActiveChat,
    };

};


// ========================================
// MESSAGE SENDER ID HELPER
// ========================================

const getSenderId = (message) => {

    if (
        message?.sender &&
        typeof message.sender === "object"
    ) {
        return message.sender.id ?? null;
    }

    return message?.sender ?? null;
};


export default useChat;
