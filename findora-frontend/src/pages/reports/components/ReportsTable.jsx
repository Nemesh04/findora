import React from "react";
import { Eye, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ReportStatusBadge from "./ReportStatusBadge";

const ReportsTable = ({ reports, loading }) => {
    const navigate = useNavigate();

    if (loading) {
        return <div className="reports-loading">Loading reports...</div>;
    }

    if (!reports.length) {
        return (
            <div className="reports-empty glass-card">
                <h3>No reports found</h3>
                <p>Try changing your filters or create a new report.</p>
            </div>
        );
    }

    return (
        <div className="reports-table-wrapper glass-card">
            <table className="reports-table">
                <thead>
                    <tr>
                        <th>Item</th>
                        <th>Type</th>
                        <th>Category</th>
                        <th>Location</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>
                    {reports.map((report) => (
                        <tr key={report.id}>
                            <td>
                                <strong>{report.title}</strong>
                                <small>{report.item_date || "Date unavailable"}</small>
                            </td>
                            <td>
                                <span className={`report-type type-${report.report_type?.toLowerCase()}`}>
                                    {report.report_type}
                                </span>
                            </td>
                            <td>{report.category_name || "—"}</td>
                            <td>
                                <span className="table-location">
                                    <MapPin size={14} />
                                    {report.city || report.location || "—"}
                                </span>
                            </td>
                            <td><ReportStatusBadge status={report.status} /></td>
                            <td>
                                <button
                                    className="table-action-btn"
                                    onClick={() => navigate(`/reports/${report.id}`)}
                                    title="View report"
                                >
                                    <Eye size={17} />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ReportsTable;