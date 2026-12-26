import React from "react";
import "./NotificationFilters.css";

const NotificationFilters = ({
  activeFilter,
  onFilterChange,
  unreadCount,
  totalCount,
}) => {
  const filters = [
    { label: "All Notifications", value: "ALL", count: totalCount },
    { label: "Unread", value: "UNREAD", count: unreadCount },
    { label: "Read", value: "READ", count: totalCount - unreadCount },
  ];

  return (
    <div className="notification-filters">
      <div className="notification-filter-tabs">
        {filters.map((filter) => (
          <button
            type="button"
            key={filter.value}
            className={`notification-filter-tab ${
              activeFilter === filter.value ? "active" : ""
            }`}
            onClick={() => onFilterChange(filter.value)}
          >
            {filter.label}
            <span>{filter.count}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default NotificationFilters;