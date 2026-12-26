import React from "react";
import {
  Package,
  MessageCircle,
  ShieldCheck,
  AlertCircle,
  Info,
  Check,
  Trash2,
  Bell,
} from "lucide-react";
import "./NotificationItem.css";

const getNotificationIcon = (type) => {
  switch (type) {
    case "MATCH":
      return <Package size={21} />;
    case "MESSAGE":
      return <MessageCircle size={21} />;
    case "REPORT":
      return <ShieldCheck size={21} />;
    case "SECURITY":
      return <AlertCircle size={21} />;
    case "SYSTEM":
      return <Info size={21} />;
    default:
      return <Bell size={21} />;
  }
};

const getNotificationColor = (type) => {
  switch (type) {
    case "MATCH":
      return "match";
    case "MESSAGE":
      return "message";
    case "REPORT":
      return "report";
    case "SECURITY":
      return "security";
    case "SYSTEM":
      return "system";
    default:
      return "default";
  }
};

const getTimeAgo = (date) => {
  if (!date) return "Recently";

  const difference = Math.max(0, Date.now() - new Date(date).getTime());

  if (Number.isNaN(difference)) return "Recently";

  const minutes = Math.floor(difference / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hr ago`;
  if (days < 7) return `${days} days ago`;

  return new Date(date).toLocaleDateString();
};

const NotificationItem = ({
  notification,
  onMarkRead,
  onDelete,
}) => {
  const color = getNotificationColor(notification.type);

  return (
    <div
      className={`notification-item ${
        !notification.is_read ? "unread" : ""
      }`}
    >
      <div className={`notification-item-icon ${color}`}>
        {getNotificationIcon(notification.type)}
      </div>

      <div className="notification-item-content">
        <div className="notification-item-title-row">
          <h3>{notification.title}</h3>
          {!notification.is_read && (
            <span className="notification-unread-dot" />
          )}
        </div>

        <p>{notification.message}</p>

        <span className="notification-item-time">
          {getTimeAgo(notification.created_at)}
        </span>
      </div>

      <div className="notification-item-actions">
        {!notification.is_read && (
          <button
            type="button"
            className="notification-item-action mark"
            title="Mark as read"
            onClick={() => onMarkRead(notification.id)}
          >
           <span style={{ fontSize: "18px", color: "green" }}>✓</span>
          </button>
        )}

        <button
          type="button"
          className="notification-item-action delete"
          title="Delete notification"
          onClick={() => onDelete(notification.id)}
        >
          <Trash2 size={17} />
        </button>
      </div>
    </div>
  );
};

export default NotificationItem;