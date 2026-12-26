
import React from "react";
import { FileText, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const AdminActivity = ({ reports, matches, loading }) => {
    const activities = [
        ...reports.map(item => ({
            id: `report-${item.id}`,
            title: item.title || item.item_name || "Report submitted",
            type: "Report",
            status: item.status || "PENDING",
            date: item.created_at || item.date_lost || item.date_found,
            icon: FileText,
            path: `/reports/${item.id}`
        })),

        ...matches.map(item => ({
            id: `match-${item.id}`,
            title: `Match #${item.id}`,
            type: "AI Match",
            status: item.status || "GENERATED",
            date: item.created_at,
            icon: Sparkles,
            path: `/matching/${item.id}`
        }))
    ].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
        .slice(0, 6);

    return (
        <div className="admin-activity-card">
            <div className="admin-card-heading">
                <div>
                    <h3>Recent Activity</h3>
                    <p>Latest reports and matching activity</p>
                </div>

                <Link to="/reports" className="admin-view-link">
                    Reports
                </Link>
            </div>

            {loading ? (
                <div className="admin-chart-loading">Loading activity...</div>
            ) : activities.length === 0 ? (
                <div className="admin-empty-state">
                    <FileText size={28} />
                    <p>No recent activity available.</p>
                </div>
            ) : (
                <div className="admin-activity-list">
                    {activities.map(item => {
                        const Icon = item.icon;

                        return (
                            <Link
                                to={item.path}
                                className="admin-activity-item"
                                key={item.id}
                            >
                                <div className="admin-activity-icon">
                                    <Icon size={17} />
                                </div>

                                <div className="admin-activity-info">
                                    <strong>{item.title}</strong>
                                    <span>
                                        {item.type} · {item.status}
                                    </span>
                                </div>

                                <time>
                                    {item.date
                                        ? new Date(item.date).toLocaleDateString(
                                            "en-IN",
                                            {
                                                day: "2-digit",
                                                month: "short"
                                            }
                                        )
                                        : "—"}
                                </time>
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default AdminActivity;
