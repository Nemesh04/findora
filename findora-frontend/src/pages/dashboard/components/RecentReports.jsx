
import React from "react";
import { Link } from "react-router-dom";
import { MapPin, CalendarDays, PackageSearch } from "lucide-react";

const RecentReports = ({ reports, loading }) => {
    const recentReports = [...reports]
        .sort((a, b) => {
            return new Date(b.created_at || 0) - new Date(a.created_at || 0);
        })
        .slice(0, 5);

    const formatDate = (value) => {
        if (!value) return "Date unavailable";

        return new Date(value).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    return (
        <div className="dashboard-list-card">
            <div className="section-heading">
                <div>
                    <h3>Recent Reports</h3>
                    <p>Your latest lost and found reports</p>
                </div>

                <Link to="/reports" className="section-link">
                    View all
                </Link>
            </div>

            {loading ? (
                <div className="empty-dashboard-state">
                    Loading reports...
                </div>
            ) : recentReports.length === 0 ? (
                <div className="empty-dashboard-state">
                    <PackageSearch size={34} />
                    <strong>No reports yet</strong>
                    <span>Your submitted reports will appear here.</span>
                </div>
            ) : (
                <div className="recent-report-list">
                    {recentReports.map((report) => (
                        <div className="recent-report-item" key={report.id}>
                            <div className={`report-type-icon ${
                                report.report_type === "LOST" ? "lost-type" : "found-type"
                            }`}>
                                <PackageSearch size={19} />
                            </div>

                            <div className="recent-report-info">
                                <strong>{report.title}</strong>

                                <div className="report-meta">
                                    <span>
                                        <MapPin size={12} />
                                        {report.city || report.location || "Location unavailable"}
                                    </span>

                                    <span>
                                        <CalendarDays size={12} />
                                        {formatDate(report.created_at)}
                                    </span>
                                </div>
                            </div>

                            <div className="report-item-status">
                                <span className={`report-type-badge ${
                                    report.report_type === "LOST" ? "lost-badge" : "found-badge"
                                }`}>
                                    {report.report_type || "REPORT"}
                                </span>

                                <span className={`report-status-badge ${
                                    (report.status || "").toLowerCase()
                                }`}>
                                    {report.status || "UNKNOWN"}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default RecentReports;
