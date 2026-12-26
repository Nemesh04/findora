import React from "react";
import { CalendarDays, MapPin, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ReportStatusBadge from "./ReportStatusBadge";

const ReportCard = ({ report }) => {
    const navigate = useNavigate();

    const image = report.images?.[0];
    const imageUrl =
        typeof image === "string"
            ? image
            : image?.image || image?.image_url || image?.url;

    return (
        <article className="report-card glass-card">
            <div className="report-card-image">
                {imageUrl ? (
                    <img src={imageUrl} alt={report.title} />
                ) : (
                    <div className="report-image-placeholder">
                        {report.report_type === "LOST" ? "?" : "✓"}
                    </div>
                )}

                <span className={`report-type type-${report.report_type?.toLowerCase()}`}>
                    {report.report_type}
                </span>
            </div>

            <div className="report-card-content">
                <div className="report-card-top">
                    <span>{report.category_name || "Uncategorized"}</span>
                    <ReportStatusBadge status={report.status} />
                </div>

                <h3>{report.title}</h3>
                <p className="report-card-description">
                    {report.description || "No description available."}
                </p>

                <div className="report-card-meta">
                    <span><MapPin size={15} /> {report.city || report.location || "Location unavailable"}</span>
                    <span>
                        <CalendarDays size={15} />
                        {report.item_date || "Date unavailable"}
                    </span>
                </div>

                <button
                    className="report-view-btn"
                    onClick={() => navigate(`/reports/${report.id}`)}
                >
                    View Details <Eye size={16} />
                </button>
            </div>
        </article>
    );
};

export default ReportCard;