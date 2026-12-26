
import React from "react";
import { Bell, RefreshCw, CalendarDays } from "lucide-react";
import { Link } from "react-router-dom";

const DashboardHeader = ({ user, notificationCount, onRefresh, loading }) => {
    const today = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    return (
        <header className="dashboard-header">
            <div className="dashboard-header-text">
                <span className="dashboard-eyebrow">WORKSPACE OVERVIEW</span>
                <h1>
                    Welcome back,{" "}
                    {user?.first_name || "Explorer"}!
                    <span className="welcome-wave"> 👋</span>
                </h1>
                <p>Here's what's happening with your Findora account today.</p>

                <div className="dashboard-date">
                    <CalendarDays size={15} />
                    <span>{today}</span>
                </div>
            </div>

            <div className="dashboard-header-actions">
                <button
                    className="dashboard-refresh"
                    onClick={onRefresh}
                    disabled={loading}
                    title="Refresh dashboard"
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "refresh-spinning" : ""}
                    />
                </button>

                <Link
                    to="/notifications"
                    className="dashboard-bell"
                    aria-label="Notifications"
                >
                    <Bell size={19} />
                    {notificationCount > 0 && (
                        <span>{notificationCount}</span>
                    )}
                </Link>

                <div className="dashboard-header-user">
                    <div className="header-avatar">
                        {user?.first_name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                    <div>
                        <strong>
                            {user?.first_name || "User"}
                        </strong>
                        <span>{user?.role || "Member"}</span>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default DashboardHeader;
