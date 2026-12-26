
import React from "react";
import { Link } from "react-router-dom";
import { Users, ArrowUpRight } from "lucide-react";

const RecentUsers = ({ users, loading }) => {
    const recentUsers = [...users]
        .sort((a, b) => {
            return new Date(b.date_joined || b.created_at || 0) -
                new Date(a.date_joined || a.created_at || 0);
        })
        .slice(0, 5);

    return (
        <div className="admin-activity-card">
            <div className="admin-card-heading">
                <div>
                    <h3>Recent Registrations</h3>
                    <p>Latest users who joined Findora</p>
                </div>

                <Link to="/users" className="admin-view-link">
                    View all <ArrowUpRight size={15} />
                </Link>
            </div>

            {loading ? (
                <div className="admin-chart-loading">Loading users...</div>
            ) : recentUsers.length === 0 ? (
                <div className="admin-empty-state">
                    <Users size={28} />
                    <p>No registered users found.</p>
                </div>
            ) : (
                <div className="admin-recent-user-list">
                    {recentUsers.map(item => (
                        <div className="admin-recent-user" key={item.id}>
                            <div className="admin-user-avatar">
                                {(item.first_name || item.email || "U")
                                    .charAt(0)
                                    .toUpperCase()}
                            </div>

                            <div className="admin-recent-user-info">
                                <strong>
                                    {item.first_name || item.email || "User"}
                                    {item.last_name ? ` ${item.last_name}` : ""}
                                </strong>

                                <span>{item.email}</span>
                            </div>

                            <span
                                className={`admin-user-status ${
                                    item.is_active ? "active" : "inactive"
                                }`}
                            >
                                {item.is_active ? "Active" : "Inactive"}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default RecentUsers;
