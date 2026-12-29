
import React, { useEffect, useState } from "react";
import {
    ArrowLeft,
    CalendarDays,
    MapPin,
    Pencil,
    Trash2
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import API from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import ReportStatusBadge from "./components/ReportStatusBadge";
import "./ReportDetails.css";

// Backend base URL
const API_BASE_URL = (
    process.env.REACT_APP_API_BASE_URL || "http://127.0.0.1:8000/api/v1"
)
    .replace(/\/api\/v1\/?$/, "")
    .replace(/\/$/, "");

// Convert relative image URL into absolute URL
const getImageUrl = (image) => {
    const rawUrl =
        typeof image === "string"
            ? image
            : image?.image || image?.image_url || image?.url;

    if (!rawUrl) return null;

    if (rawUrl.startsWith("http")) {
        return rawUrl;
    }

    return `${API_BASE_URL}/${rawUrl.replace(/^\/+/, "")}`;
};

const ReportDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const response = await API.get(`/reports/${id}/`);
                setReport(response.data?.data ?? response.data);
            } catch (error) {
                toast.error(
                    error.response?.data?.message || "Unable to load report."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchReport();
    }, [id]);

    const ownerId = report?.user?.id ?? report?.user;

    const canManage =
        user?.id !== undefined &&
        String(user.id) === String(ownerId);

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to delete this report?")) {
            return;
        }

        setDeleting(true);

        try {
            await API.delete(`/reports/${id}/`);
            toast.success("Report deleted successfully.");
            navigate("/reports");
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to delete report."
            );
        } finally {
            setDeleting(false);
        }
    };

    if (loading) {
        return (
            <div className="report-detail-loading">
                Loading report...
            </div>
        );
    }

    if (!report) {
        return (
            <div className="report-detail-empty">
                <h2>Report not found</h2>
                <Link to="/reports">Back to Reports</Link>
            </div>
        );
    }

    // Get all report images with correct URLs
    const images = (report.images || [])
        .map(getImageUrl)
        .filter(Boolean);

    return (
        <div className="report-details-page">
            <Link to="/reports" className="report-back-link">
                <ArrowLeft size={17} /> Back to Reports
            </Link>

            <div className="report-details-heading">
                <div>
                    <span className="reports-eyebrow">
                        REPORT #{report.id}
                    </span>
                    <h1>{report.title}</h1>
                    <p>Review the complete item report information.</p>
                </div>

                <div className="report-detail-actions">
                    {canManage && (
                        <>
                            <button
                                className="report-edit-btn"
                                onClick={() => navigate(`/reports/${id}/edit`)}
                            >
                                <Pencil size={16} /> Edit
                            </button>

                            <button
                                className="report-delete-btn"
                                onClick={handleDelete}
                                disabled={deleting}
                            >
                                <Trash2 size={16} />
                                {deleting ? "Deleting..." : "Delete"}
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div className="report-details-layout">
                <section className="report-detail-main glass-card">
                    <div className="report-detail-badges">
                        <span
                            className={`report-type type-${report.report_type?.toLowerCase()}`}
                        >
                            {report.report_type}
                        </span>

                        <ReportStatusBadge status={report.status} />
                    </div>

                    {images.length > 0 ? (
                        <div className="report-detail-gallery">
                            {images.map((image, index) => (
                                <img
                                    key={index}
                                    src={image}
                                    alt={`${report.title} ${index + 1}`}
                                    loading="lazy"
                                    onError={(event) => {
                                        console.error(
                                            "Report detail image failed:",
                                            event.currentTarget.src
                                        );
                                    }}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="report-detail-no-image">
                            No item images available
                        </div>
                    )}

                    <h2>Item Description</h2>

                    <p className="report-detail-description">
                        {report.description}
                    </p>

                    {report.rejection_reason && (
                        <div className="report-rejection-note">
                            <strong>Rejection Reason</strong>
                            <p>{report.rejection_reason}</p>
                        </div>
                    )}
                </section>

                <aside className="report-detail-sidebar glass-card">
                    <h3>Report Information</h3>

                    <div className="detail-info-item">
                        <span>Category</span>
                        <strong>{report.category_name || "—"}</strong>
                    </div>

                    <div className="detail-info-item">
                        <span>Item Date</span>
                        <strong>
                            <CalendarDays size={15} />
                            {report.item_date || "—"}
                        </strong>
                    </div>

                    <div className="detail-info-item">
                        <span>Location</span>
                        <strong>
                            <MapPin size={15} />
                            {report.location || "—"}
                        </strong>
                    </div>

                    <div className="detail-info-item">
                        <span>City</span>
                        <strong>{report.city || "—"}</strong>
                    </div>

                    <div className="detail-info-item">
                        <span>State</span>
                        <strong>{report.state || "—"}</strong>
                    </div>

                    <div className="detail-info-item">
                        <span>Reported By</span>
                        <strong>
                            {report.user_name || "Community Member"}
                        </strong>
                    </div>

                    <div className="detail-info-item">
                        <span>Created On</span>
                        <strong>
                            {report.created_at
                                ? new Date(
                                      report.created_at
                                  ).toLocaleDateString()
                                : "—"}
                        </strong>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default ReportDetails;
