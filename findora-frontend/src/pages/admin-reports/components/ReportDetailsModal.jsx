
import React, { useState } from "react";
import {
    X,
    MapPin,
    CalendarDays,
    User,
    CheckCircle,
    XCircle,
    CheckCheck
} from "lucide-react";

const ReportDetailsModal = ({
    report,
    loading,
    actionLoading,
    onClose,
    onModerate
}) => {
    const [rejectionReason, setRejectionReason] = useState("");

    if (!report) return null;

    const isPending = report.status === "PENDING";

    const handleReject = () => {
        if (!rejectionReason.trim()) {
            return;
        }

        onModerate(report.id, "REJECTED", rejectionReason.trim());
    };

    return (
        <div className="admin-report-modal-overlay" onClick={onClose}>
            <div
                className="admin-report-modal"
                onClick={event => event.stopPropagation()}
            >
                <div className="admin-report-modal-header">
                    <div>
                        <span>REPORT DETAILS</span>
                        <h2>
                            {report.title || report.item_name || "Report"}
                        </h2>
                    </div>

                    <button onClick={onClose} aria-label="Close">
                        <X size={21} />
                    </button>
                </div>

                {loading ? (
                    <div className="admin-report-modal-loading">
                        Loading report details...
                    </div>
                ) : (
                    <>
                        <div className="admin-report-modal-body">
                            <div className="admin-report-detail-badges">
                                <span className={`admin-report-type ${String(report.report_type || "").toLowerCase()}`}>
                                    {report.report_type || "—"}
                                </span>

                                <span className={`admin-report-status ${String(report.status || "").toLowerCase()}`}>
                                    {report.status || "—"}
                                </span>
                            </div>

                            <div className="admin-report-detail-grid">
                                <div>
                                    <span><MapPin size={15} /> Location</span>
                                    <strong>{report.location || "Not specified"}</strong>
                                </div>

                                <div>
                                    <span><CalendarDays size={15} /> Report Date</span>
                                    <strong>
                                        {report.date_lost ||
                                            report.date_found ||
                                            report.created_at
                                            ? new Date(
                                                report.date_lost ||
                                                report.date_found ||
                                                report.created_at
                                            ).toLocaleDateString("en-IN")
                                            : "Not specified"}
                                    </strong>
                                </div>

                                <div>
                                    <span><User size={15} /> Reporter</span>
                                    <strong>
                                        {report.reporter_name ||
                                            report.user_name ||
                                            report.owner_email ||
                                            report.user_email ||
                                            "Not available"}
                                    </strong>
                                </div>

                                <div>
                                    <span>Category</span>
                                    <strong>
                                        {report.category_name ||
                                            report.category?.name ||
                                            "Not specified"}
                                    </strong>
                                </div>
                            </div>

                            <div className="admin-report-description">
                                <h3>Description</h3>
                                <p>
                                    {report.description ||
                                        "No description provided."}
                                </p>
                            </div>

                            {report.image && (
                                <div className="admin-report-image">
                                    <h3>Report Image</h3>
                                    <img
                                        src={report.image}
                                        alt="Reported item"
                                    />
                                </div>
                            )}

                            {isPending && (
                                <div className="admin-rejection-field">
                                    <label htmlFor="rejectionReason">
                                        Rejection reason (required only when rejecting)
                                    </label>

                                    <textarea
                                        id="rejectionReason"
                                        rows="3"
                                        value={rejectionReason}
                                        onChange={event =>
                                            setRejectionReason(event.target.value)
                                        }
                                        placeholder="Explain why this report is being rejected..."
                                    />
                                </div>
                            )}
                        </div>

                        {isPending && (
                            <div className="admin-report-modal-actions">
                                <button
                                    className="admin-report-reject-btn"
                                    disabled={
                                        actionLoading ||
                                        !rejectionReason.trim()
                                    }
                                    onClick={handleReject}
                                >
                                    <XCircle size={17} />
                                    Reject
                                </button>

                                <button
                                    className="admin-report-approve-btn"
                                    disabled={actionLoading}
                                    onClick={() =>
                                        onModerate(report.id, "APPROVED")
                                    }
                                >
                                    <CheckCircle size={17} />
                                    Approve
                                </button>
                            </div>
                        )}

                        {report.status === "APPROVED" && (
                            <div className="admin-report-modal-actions">
                                <button
                                    className="admin-report-approve-btn"
                                    disabled={actionLoading}
                                    onClick={() =>
                                        onModerate(report.id, "RESOLVED")
                                    }
                                >
                                    <CheckCheck size={17} />
                                    Mark as Resolved
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default ReportDetailsModal;
