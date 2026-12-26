import React from "react";
import { Bell, CheckCheck, Trash2 } from "lucide-react";
import "./NotificationHeader.css";

const NotificationHeader = ({
  unreadCount,
  onMarkAllRead,
  onClearAll,
}) => {
  return (
    <div className="notification-header">
      <div className="notification-heading">
        <div className="notification-heading-icon">
          <Bell size={25} />
          {unreadCount > 0 && <span />}
        </div>

        <div>
          <h1>Notifications</h1>
          <p>Stay updated with your Findora activity.</p>
        </div>
      </div>

      <div className="notification-header-actions">
        <button
          type="button"
          className="notification-action-btn"
          onClick={onMarkAllRead}
          disabled={unreadCount === 0}
        >
          <CheckCheck size={17} />
          Mark all as read
        </button>

        <button
          type="button"
          className="notification-clear-btn"
          onClick={onClearAll}
        >
          <Trash2 size={17} />
          Clear all
        </button>
      </div>
    </div>
  );
};

export default NotificationHeader;