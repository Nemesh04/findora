
import React, { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import API from "../../services/api";
import ReportForm from "./components/ReportForm";
import "./CreateReport.css";

const CreateReport = () => {
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [loadingCategories, setLoadingCategories] = useState(true);

    useEffect(() => {
        const loadCategories = async () => {
            try {
                const response = await API.get("/categories/");

                // Debug: Check actual API response
                console.log("CATEGORY API RESPONSE:", response.data);

                const responseData = response.data;

                // Handle different API response formats
                const payload =
                    responseData?.data ??
                    responseData?.results ??
                    responseData;

                const categoryList = Array.isArray(payload)
                    ? payload
                    : Array.isArray(payload?.results)
                        ? payload.results
                        : [];

                console.log("EXTRACTED CATEGORIES:", categoryList);

                setCategories(categoryList);

                if (categoryList.length === 0) {
                    console.warn("No categories found in API response.");
                    toast.error("No categories available.");
                }
            } catch (error) {
                console.error("CATEGORY API ERROR:", error);
                console.error(
                    "ERROR RESPONSE:",
                    error.response?.data
                );

                toast.error(
                    error.response?.data?.message ||
                    "Unable to load categories."
                );

                setCategories([]);
            } finally {
                setLoadingCategories(false);
            }
        };

        loadCategories();
    }, []);

    const handleSubmit = async (form, files) => {
        if (!form.category) {
            toast.error("Please select a category.");
            return;
        }

        setSubmitting(true);

        try {
            const formData = new FormData();

            Object.entries(form).forEach(([key, value]) => {
                if (
                    value !== "" &&
                    value !== null &&
                    value !== undefined
                ) {
                    formData.append(key, value);
                }
            });

            files.forEach((file) => {
                formData.append("images", file);
            });

            await API.post("/reports/", formData);

            toast.success("Report created successfully!");
            navigate("/reports");
        } catch (error) {
            console.error("CREATE REPORT ERROR:", error);
            console.error(
                "REPORT ERROR RESPONSE:",
                error.response?.data
            );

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
                "Unable to create report."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="create-report-page">
            <Link to="/reports" className="report-back-link">
                <ArrowLeft size={17} />
                Back to Reports
            </Link>

            <div className="create-report-heading">
                <span className="reports-eyebrow">
                    CONTRIBUTE TO FINDORA
                </span>

                <h1>Create a Report</h1>

                <p>
                    Share details about a lost or found item with the
                    community.
                </p>
            </div>

            {loadingCategories ? (
                <div className="report-form glass-card">
                    Loading categories...
                </div>
            ) : (
                <ReportForm
                    categories={categories}
                    onSubmit={handleSubmit}
                    submitting={submitting}
                    submitLabel="Publish Report"
                />
            )}
        </div>
    );
};

export default CreateReport;
