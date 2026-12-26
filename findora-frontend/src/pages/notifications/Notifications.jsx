
import React, {
    useCallback,
    useEffect,
    useMemo,
    useState
} from "react";

import { Search, Filter } from "lucide-react";

import "./Notifications.css";

import notificationServices from "../../services/notificationServices";

import { useNotifications } from "../../context/NotificationContext";

import NotificationHeader from "./components/NotificationHeader";
import NotificationStats from "./components/NotificationStats";
import NotificationFilters from "./components/NotificationFilters";
import NotificationList from "./components/NotificationList";


const normalizeNotification = (item) => ({
    ...item,
    type: item.notification_type || item.type || "SYSTEM"
});


const Notifications = () => {

    const {
        notifications: liveNotifications,
        unreadCount,
        markNotificationRead,
        markAllNotificationsRead,
        removeNotification,
        clearNotifications,
        fetchUnreadCount
    } = useNotifications();

    const [notifications, setNotifications] = useState([]);

    const [activeFilter, setActiveFilter] = useState("ALL");
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);


    // ==========================================
    // LOAD NOTIFICATIONS
    // ==========================================

    const loadNotifications = useCallback(async (page = 1) => {

        try {

            setLoading(true);
            setError("");

            const response =
                await notificationServices.getNotifications(page);

            const list = Array.isArray(response?.data)
                ? response.data.map(normalizeNotification)
                : [];

            setNotifications(list);

            setTotalPages(response?.total_pages ?? 1);
            setCurrentPage(response?.current_page ?? page);

            fetchUnreadCount();

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to load notifications."
            );

        } finally {

            setLoading(false);

        }

    }, [fetchUnreadCount]);


    useEffect(() => {
        loadNotifications(1);
    }, [loadNotifications]);


    // ==========================================
    // RECEIVE LIVE NOTIFICATIONS
    // ==========================================

    useEffect(() => {

        if (!liveNotifications.length) return;

        setNotifications(previous => {

            const existingIds = new Set(
                previous.map(item => item.id)
            );

            const newNotifications = liveNotifications
                .filter(item => !existingIds.has(item.id))
                .map(normalizeNotification);

            if (!newNotifications.length) {
                return previous;
            }

            return [
                ...newNotifications,
                ...previous
            ];

        });

    }, [liveNotifications]);


    // ==========================================
    // FILTER + SEARCH
    // ==========================================

    const filteredNotifications = useMemo(() => {

        return notifications.filter(notification => {

            const matchesFilter =
                activeFilter === "ALL" ||
                (
                    activeFilter === "UNREAD" &&
                    !notification.is_read
                ) ||
                (
                    activeFilter === "READ" &&
                    notification.is_read
                );

            const searchText = (
                `${notification.title || ""} ${notification.message || ""}`
            ).toLowerCase();

            return (
                matchesFilter &&
                searchText.includes(search.toLowerCase())
            );

        });

    }, [notifications, activeFilter, search]);


    // ==========================================
    // MARK SINGLE NOTIFICATION READ
    // ==========================================

    const markAsRead = async (id) => {

        const selected = notifications.find(
            item => item.id === id
        );

        if (!selected || selected.is_read) return;

        try {

            setActionLoading(true);
            setError("");

            await notificationServices.markAsRead(id);

            setNotifications(previous =>
                previous.map(item =>
                    item.id === id
                        ? { ...item, is_read: true }
                        : item
                )
            );

            markNotificationRead(id);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to mark notification as read."
            );

        } finally {

            setActionLoading(false);

        }

    };


    // ==========================================
    // MARK ALL READ
    // ==========================================

    const markAllAsRead = async () => {

        if (unreadCount === 0) return;

        try {

            setActionLoading(true);
            setError("");

            await notificationServices.markAllAsRead();

            setNotifications(previous =>
                previous.map(item => ({
                    ...item,
                    is_read: true
                }))
            );

            markAllNotificationsRead();

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to mark all as read."
            );

        } finally {

            setActionLoading(false);

        }

    };


    // ==========================================
    // DELETE SINGLE NOTIFICATION
    // ==========================================

    const deleteNotification = async (id) => {

        const selected = notifications.find(
            item => item.id === id
        );

        if (!selected) return;

        try {

            setActionLoading(true);
            setError("");

            await notificationServices.deleteNotification(id);

            setNotifications(previous =>
                previous.filter(item => item.id !== id)
            );

            removeNotification(id, !selected.is_read);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to delete notification."
            );

        } finally {

            setActionLoading(false);

        }

    };


    // ==========================================
    // DELETE ALL
    // ==========================================

    const clearAll = async () => {

        if (notifications.length === 0) return;

        try {

            setActionLoading(true);
            setError("");

            await notificationServices.deleteAllNotifications();

            setNotifications([]);
            setTotalPages(1);
            setCurrentPage(1);

            clearNotifications();
            fetchUnreadCount();

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to delete notifications."
            );

        } finally {

            setActionLoading(false);

        }

    };


    // ==========================================
    // PAGINATION
    // ==========================================

    const handlePageChange = (page) => {

        if (
            page >= 1 &&
            page <= totalPages &&
            page !== currentPage
        ) {
            loadNotifications(page);
        }

    };


    return (

        <div className="notifications-page">

            <NotificationHeader
                unreadCount={unreadCount}
                onMarkAllRead={markAllAsRead}
                onClearAll={clearAll}
            />

            <NotificationStats
                notifications={notifications}
            />

            <div className="notifications-toolbar">

                <div className="notifications-search">

                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Search notifications..."
                        value={search}
                        onChange={event =>
                            setSearch(event.target.value)
                        }
                    />

                </div>

                <div className="notifications-toolbar-info">

                    <Filter size={16} />

                    <span>
                        {filteredNotifications.length} notifications
                    </span>

                </div>

            </div>


            <NotificationFilters
                activeFilter={activeFilter}
                onFilterChange={setActiveFilter}
                unreadCount={unreadCount}
                totalCount={notifications.length}
            />


            {error && (

                <div className="notification-error">

                    {error}

                    <button
                        type="button"
                        onClick={() => loadNotifications(currentPage)}
                    >
                        Retry
                    </button>

                </div>

            )}


            {loading ? (

                <div className="notification-loading">

                    <div className="notification-spinner" />

                    <p>Loading notifications...</p>

                </div>

            ) : (

                <>

                    <NotificationList
                        notifications={filteredNotifications}
                        onMarkRead={markAsRead}
                        onDelete={deleteNotification}
                    />


                    {totalPages > 1 && (

                        <div className="notification-pagination">

                            <button
                                type="button"
                                disabled={
                                    currentPage <= 1 ||
                                    loading ||
                                    actionLoading
                                }
                                onClick={() =>
                                    handlePageChange(currentPage - 1)
                                }
                            >
                                Previous
                            </button>

                            <span>
                                Page {currentPage} of {totalPages}
                            </span>

                            <button
                                type="button"
                                disabled={
                                    currentPage >= totalPages ||
                                    loading ||
                                    actionLoading
                                }
                                onClick={() =>
                                    handlePageChange(currentPage + 1)
                                }
                            >
                                Next
                            </button>

                        </div>

                    )}

                </>

            )}

        </div>

    );

};

export default Notifications;
