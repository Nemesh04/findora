
import React from "react";
import { Eye, MapPin, CalendarDays, FileText } from "lucide-react";

const ReportTable = ({ reports, loading, onView }) => {
    const getStatusClass = status => {
        return String(status || "PENDING").toLowerCase();
    };

    if (loading) {
        return (
            <div className="admin-report-table-card admin-report-empty">
                Loading reports...
            </div>
        );
    }

    return (
        <div className="admin-report-table-card">
            <div className="admin-report-table-wrapper">
                <table className="admin-report-table">
                    <thead>
                        <tr>
                            <th>Report</th>
                            <th>Type</th>
                            <th>Location</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {reports.map(report => (
                            <tr key={report.id}>
                                <td>
                                    <div className="admin-report-title-cell">
                                        <div className="admin-report-row-icon">
                                            <FileText size={17} />
                                        </div>

                                        <div>
                                            <strong>
                                                {report.title ||
                                                    report.item_name ||
                                                    "Untitled Report"}
                                            </strong>
                                            <span>
                                                ID: #{report.id}
                                            </span>
                                        </div>
                                    </div>
                                </td>

                                <td>
                                    <span className={`admin-report-type ${String(report.report_type || "").toLowerCase()}`}>
                                        {report.report_type || "—"}
                                    </span>
                                </td>

                                <td>
                                    <span className="admin-report-location">
                                        <MapPin size={14} />
                                        {report.location || "Not specified"}
                                    </span>
                                </td>

                                <td>
                                    <span className="admin-report-date">
                                        <CalendarDays size={14} />
                                        {report.created_at
                                            ? new Date(report.created_at).toLocaleDateString("en-IN")
                                            : report.date_lost || report.date_found || "—"}
                                    </span>
                                </td>

                                <td>
                                    <span className={`admin-report-status ${getStatusClass(report.status)}`}>
                                        {report.status || "PENDING"}
                                    </span>
                                </td>

                                <td>
                                    <button
                                        className="admin-report-view-btn"
                                        onClick={() => onView(report)}
                                        title="View report"
                                    >
                                        <Eye size={16} />
                                        View
                                    </button>
                                </td>
                            </tr>
                        ))}

                        {reports.length === 0 && (
                            <tr>
                                <td colSpan="6">
                                    <div className="admin-report-empty">
                                        No reports found.
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ReportTable;
