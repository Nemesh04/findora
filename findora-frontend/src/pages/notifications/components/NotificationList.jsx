import React from "react";
import { BellOff } from "lucide-react";
import NotificationItem from "./NotificationItem";
import "./NotificationList.css";

const NotificationList = ({
  notifications,
  onMarkRead,
  onDelete,
}) => {
  if (!notifications.length) {
    return (
      <div className="notification-empty">
        <div className="notification-empty-icon">
          <BellOff size={30} />
        </div>
        <h3>No notifications found</h3>
        <p>
          You're all caught up. New updates will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="notification-list">
      {notifications.map((notification) => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          onMarkRead={onMarkRead}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};

export default NotificationList;