
import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState
} from "react";

import { useAuth } from "./AuthContext";
import API from "../services/api";
import toast from "react-hot-toast";

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
    const { user, loading: authLoading } = useAuth();

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [connected, setConnected] = useState(false);

    const socketRef = useRef(null);
    const reconnectTimerRef = useRef(null);
    const reconnectAttemptsRef = useRef(0);
    const mountedRef = useRef(true);

    const accessToken = localStorage.getItem("access_token");

    // ==========================================
    // FETCH NOTIFICATION COUNT
    // ==========================================

    const fetchUnreadCount = useCallback(async () => {
        try {
            const response = await API.get("/notifications/");

            if (!mountedRef.current) return;

            setUnreadCount(
                Number(response.data?.unread_count || 0)
            );

        } catch (error) {
            console.error(
                "Unread notification fetch failed:",
                error
            );
        }
    }, []);

    // ==========================================
    // ADD NEW NOTIFICATION
    // ==========================================

    const receiveNotification = useCallback((notification) => {
        if (!notification?.id) return;

        setNotifications((previous) => {
            if (previous.some(item => item.id === notification.id)) {
                return previous;
            }

            return [notification, ...previous];
        });

        if (!notification.is_read) {
            setUnreadCount(previous => previous + 1);
        }

        toast(notification.title || "New Notification", {
            icon: "🔔",
            duration: 4000
        });

    }, []);

    // ==========================================
    // UPDATE NOTIFICATION READ STATUS
    // ==========================================

    const markNotificationRead = useCallback((id) => {
        setNotifications(previous =>
            previous.map(item =>
                item.id === id
                    ? { ...item, is_read: true }
                    : item
            )
        );

        setUnreadCount(previous => Math.max(0, previous - 1));
    }, []);

    // ==========================================
    // MARK ALL READ
    // ==========================================

    const markAllNotificationsRead = useCallback(() => {
        setNotifications(previous =>
            previous.map(item => ({
                ...item,
                is_read: true
            }))
        );

        setUnreadCount(0);
    }, []);

    // ==========================================
    // DELETE NOTIFICATION
    // ==========================================

    const removeNotification = useCallback((id, wasUnread) => {
        setNotifications(previous =>
            previous.filter(item => item.id !== id)
        );

        if (wasUnread) {
            setUnreadCount(previous => Math.max(0, previous - 1));
        }
    }, []);

    // ==========================================
    // CLEAR ALL
    // ==========================================

    const clearNotifications = useCallback(() => {
        setNotifications([]);
        setUnreadCount(0);
    }, []);

    // ==========================================
    // WEBSOCKET CONNECTION
    // ==========================================

    useEffect(() => {
        mountedRef.current = true;

        if (authLoading || !user || !accessToken) {
            setConnected(false);
            return;
        }

        let cancelled = false;

        const connectWebSocket = () => {
            if (cancelled) return;

            const apiBaseURL = process.env.REACT_APP_API_BASE_URL;

            if (!apiBaseURL) {
                console.error("API base URL is missing.");
                return;
            }

            const apiURL = new URL(apiBaseURL);

            const protocol =
                apiURL.protocol === "https:" ? "wss:" : "ws:";

            const wsURL = new URL(
                `${protocol}//${apiURL.host}/ws/notifications/`
            );

            wsURL.searchParams.set("token", accessToken);

            const socket = new WebSocket(wsURL.toString());

            socketRef.current = socket;

            socket.onopen = () => {
                if (cancelled) {
                    socket.close();
                    return;
                }

                reconnectAttemptsRef.current = 0;
                setConnected(true);

                console.log("Notification WebSocket connected.");
            };

            socket.onmessage = (event) => {
                try {
                    const payload = JSON.parse(event.data);

                    if (payload.type === "notification_created") {
                        receiveNotification(payload.data);
                    }

                } catch (error) {
                    console.error(
                        "Invalid notification WebSocket message:",
                        error
                    );
                }
            };

            socket.onerror = (error) => {
                console.error(
                    "Notification WebSocket error:",
                    error
                );
            };

            socket.onclose = () => {
                if (socketRef.current === socket) {
                    socketRef.current = null;
                }

                if (cancelled) return;

                setConnected(false);

                const delay = Math.min(
                    1000 * (2 ** reconnectAttemptsRef.current),
                    30000
                );

                reconnectAttemptsRef.current += 1;

                reconnectTimerRef.current = setTimeout(
                    connectWebSocket,
                    delay
                );
            };
        };

        fetchUnreadCount();
        connectWebSocket();

        return () => {
            cancelled = true;

            clearTimeout(reconnectTimerRef.current);

            if (socketRef.current) {
                socketRef.current.close();
                socketRef.current = null;
            }

            setConnected(false);
        };

    }, [
        user,
        accessToken,
        authLoading,
        fetchUnreadCount,
        receiveNotification
    ]);

    // ==========================================
    // CONTEXT VALUE
    // ==========================================

    const value = {
        notifications,
        unreadCount,
        connected,

        receiveNotification,
        markNotificationRead,
        markAllNotificationsRead,
        removeNotification,
        clearNotifications,
        fetchUnreadCount
    };

    return (
        <NotificationContext.Provider value={value}>
            {children}
        </NotificationContext.Provider>
    );
};

// ==========================================
// CUSTOM HOOK
// ==========================================

export const useNotifications = () => {
    const context = useContext(NotificationContext);

    if (!context) {
        throw new Error(
            "useNotifications must be used inside NotificationProvider"
        );
    }

    return context;
};

export default NotificationContext;
