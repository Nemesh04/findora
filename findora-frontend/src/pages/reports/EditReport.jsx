
import React, { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";

import API from "../../services/api";
import ReportForm from "./components/ReportForm";
import "./CreateReport.css";
import "./EditReport.css";

const API_BASE_URL = (
    process.env.REACT_APP_API_BASE_URL || "http://127.0.0.1:8000/api/v1"
)
    .replace(/\/api\/v1\/?$/, "")
    .replace(/\/$/, "");

const getImageUrl = (image) => {
    const rawUrl =
        typeof image === "string"
            ? image
            : image?.image || image?.image_url || image?.url;

    if (!rawUrl) return null;

    return rawUrl.startsWith("http")
        ? rawUrl
        : `${API_BASE_URL}/${rawUrl.replace(/^\/+/, "")}`;
};

const EditReport = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [report, setReport] = useState(null);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [reportResponse, categoryResponse] = await Promise.all([
                    API.get(`/reports/${id}/`),
                    API.get("/categories/")
                ]);

                const reportData =
                    reportResponse.data?.data ?? reportResponse.data;

                const categoryPayload =
                    categoryResponse.data?.data ??
                    categoryResponse.data?.results ??
                    categoryResponse.data;

                const categoryList = Array.isArray(categoryPayload)
                    ? categoryPayload
                    : Array.isArray(categoryPayload?.results)
                        ? categoryPayload.results
                        : [];

                setReport(reportData);
                setCategories(categoryList);
            } catch (error) {
                console.error("EDIT REPORT LOAD ERROR:", error);
                console.error("ERROR RESPONSE:", error.response?.data);

                toast.error(
                    error.response?.data?.message ||
                    "Unable to load report details."
                );
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [id]);

    const initialData = report
        ? {
            ...report,
            category:
                report.category?.id ?? report.category ?? "",
            item_date: report.item_date || "",
            latitude: report.latitude ?? "",
            longitude: report.longitude ?? ""
        }
        : undefined;

    const handleUpdate = async (form, files) => {
        if (!form.category) {
            toast.error("Please select a category.");
            return;
        }

        setSubmitting(true);

        try {
            const formData = new FormData();

            Object.entries(form).forEach(([key, value]) => {
                if (
                    value !== null &&
                    value !== undefined &&
                    value !== ""
                ) {
                    formData.append(key, value);
                }
            });

            files.forEach((file) => {
                formData.append("images", file);
            });

            const response = await API.patch(
                `/reports/${id}/`,
                formData
            );

            const updatedReport =
                response.data?.data ?? response.data;

            setReport(updatedReport);

            toast.success(
                response.data?.message || "Report updated successfully!"
            );

            navigate(`/reports/${id}`);
        } catch (error) {
            console.error("UPDATE REPORT ERROR:", error);
            console.error("UPDATE RESPONSE:", error.response?.data);

            const errors = error.response?.data?.errors;

            const firstError = errors
                ? Object.values(errors)
                    .flat()
                    .map((item) =>
                        typeof item === "string"
                            ? item
                            : item?.message || ""
                    )
                    .find(Boolean)
                : null;

            toast.error(
                firstError ||
                error.response?.data?.message ||
                "Unable to update report."
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="report-detail-loading">
                Loading report details...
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

    const existingImages = (report.images || [])
        .map(getImageUrl)
        .filter(Boolean);

    return (
        <div className="create-report-page edit-report-page">
            <Link
                to={`/reports/${id}`}
                className="report-back-link"
            >
                <ArrowLeft size={17} />
                Back to Report Details
            </Link>

            <div className="create-report-heading">
                <span className="reports-eyebrow">
                    UPDATE YOUR REPORT
                </span>

                <h1>Edit Report</h1>

                <p>
                    Update your item information and add more images.
                </p>
            </div>

            {existingImages.length > 0 && (
                <div className="existing-report-images glass-card">
                    <div className="existing-images-heading">
                        <h3>Previously Uploaded Images</h3>
                        <span>{existingImages.length} Images</span>
                    </div>

                    <div className="existing-images-grid">
                        {existingImages.map((image, index) => (
                            <div
                                className="existing-image-item"
                                key={`${image}-${index}`}
                            >
                                <img
                                    src={image}
                                    alt={`Existing report image ${index + 1}`}
                                    onError={(event) => {
                                        console.error(
                                            "Existing image failed:",
                                            event.currentTarget.src
                                        );
                                    }}
                                />
                            </div>
                        ))}
                    </div>

                    <p className="existing-images-note">
                        Existing images will be preserved. You can add
                        additional images using the upload section below.
                    </p>
                </div>
            )}

            <ReportForm
                categories={categories}
                initialData={initialData}
                onSubmit={handleUpdate}
                submitting={submitting}
                submitLabel="Save Changes"
            />
        </div>
    );
};

export default EditReport;
