import React from "react";
import {
  Bell,
  BellRing,
  MailCheck,
  Inbox,
} from "lucide-react";
import "./NotificationStats.css";

const NotificationStats = ({ notifications }) => {
  const total = notifications.length;
  const unread = notifications.filter((item) => !item.is_read).length;
  const read = total - unread;

  const stats = [
    {
      title: "Total Notifications",
      value: total,
      icon: <Bell size={21} />,
      color: "blue",
    },
    {
      title: "Unread",
      value: unread,
      icon: <BellRing size={21} />,
      color: "orange",
    },
    {
      title: "Read",
      value: read,
      icon: <MailCheck size={21} />,
      color: "green",
    },
    {
      title: "Inbox Status",
      value: unread === 0 ? "All caught up" : "New updates",
      icon: <Inbox size={21} />,
      color: "purple",
    },
  ];

  return (
    <div className="notification-stats">
      {stats.map((stat) => (
        <div className="notification-stat-card" key={stat.title}>
          <div className={`notification-stat-icon ${stat.color}`}>
            {stat.icon}
          </div>

          <div className="notification-stat-content">
            <p>{stat.title}</p>
            <h3>{stat.value}</h3>
          </div>
        </div>
      ))}
    </div>
  );
};

export default NotificationStats;