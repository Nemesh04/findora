
import React, { useCallback, useEffect, useState } from "react";

import {
    LayoutGrid,
    List
} from "lucide-react";

import { toast } from "react-hot-toast";

import API from "../../services/api";

import ReportsHeader from "./components/ReportsHeader";
import ReportsFilters from "./components/ReportsFilters";
import ReportsTable from "./components/ReportsTable";
import ReportCard from "./components/ReportCard";
import ReportsPagination from "./components/ReportsPagination";

import "./Reports.css";


const Reports = () => {

    const [reports, setReports] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [type, setType] = useState("");
    const [status, setStatus] = useState("");
    const [category, setCategory] = useState("");
    const [city, setCity] = useState("");

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);

    // Cards / List View
    const [viewMode, setViewMode] = useState("cards");


    // ==========================================
    // FETCH CATEGORIES
    // ==========================================

    const fetchCategories = useCallback(async () => {

        try {

            const response = await API.get("/categories/");

            const payload = response.data?.data ?? response.data;

            setCategories(
                Array.isArray(payload)
                    ? payload
                    : payload.results || []
            );

        } catch {
            setCategories([]);
        }

    }, []);


    // ==========================================
    // FETCH REPORTS
    // ==========================================

    const fetchReports = useCallback(async () => {

        setLoading(true);

        try {

            const params = { page };

            if (type) params.type = type;
            if (category) params.category = category;
            if (city.trim()) params.city = city.trim();

            const response = await API.get("/reports/", { params });

            const payload = response.data?.data ?? response.data;

            const items = Array.isArray(payload)
                ? payload
                : payload.results || [];

            const filtered = status
                ? items.filter(item => item.status === status)
                : items;

            setReports(filtered);

            setTotalCount(payload.count ?? items.length);

            setTotalPages(
                payload.count && payload.results
                    ? Math.max(
                        1,
                        Math.ceil(
                            payload.count /
                            (payload.page_size || 10)
                        )
                    )
                    : 1
            );

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Unable to load reports."
            );

            setReports([]);

        } finally {

            setLoading(false);

        }

    }, [page, type, category, city, status]);


    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);


    useEffect(() => {
        fetchReports();
    }, [fetchReports]);


    useEffect(() => {
        setPage(1);
    }, [type, category, city, status]);


    // ==========================================
    // SEARCH
    // ==========================================

    const visibleReports = reports.filter(report =>
        (report.title || "")
            .toLowerCase()
            .includes(search.toLowerCase())
    );


    // ==========================================
    // RESET FILTERS
    // ==========================================

    const resetFilters = () => {

        setType("");
        setStatus("");
        setCategory("");
        setCity("");
        setSearch("");
        setPage(1);

    };


    // ==========================================
    // RENDER
    // ==========================================

    return (

        <div className="reports-page">

            <ReportsHeader
                search={search}
                setSearch={setSearch}
            />


            {/* SUMMARY CARDS */}

            <div className="reports-summary-row">

                <div className="reports-summary-card glass-card">
                    <span>Total Reports</span>
                    <strong>{totalCount}</strong>
                </div>

                <div className="reports-summary-card glass-card">
                    <span>Showing</span>
                    <strong>{visibleReports.length}</strong>
                </div>

                <div className="reports-summary-card glass-card">
                    <span>Categories</span>
                    <strong>{categories.length}</strong>
                </div>

            </div>


            {/* FILTERS */}

            <ReportsFilters
                type={type}
                setType={setType}
                status={status}
                setStatus={setStatus}
                category={category}
                setCategory={setCategory}
                categories={categories}
                city={city}
                setCity={setCity}
                onReset={resetFilters}
            />


            {/* ALL REPORTS HEADING + VIEW TOGGLE */}

            <div className="reports-section-heading">

                <div>
                    <h2>All Reports</h2>
                    <p>Manage lost and found item reports.</p>
                </div>

                <div className="reports-heading-actions">

                    <span className="reports-count">
                        {visibleReports.length} reports shown
                    </span>

                    <div
                        className="reports-view-toggle"
                        role="group"
                        aria-label="Report view"
                    >

                        <button
                            type="button"
                            className={
                                viewMode === "cards"
                                    ? "active"
                                    : ""
                            }
                            onClick={() => setViewMode("cards")}
                            title="Card View"
                            aria-label="Card View"
                            aria-pressed={viewMode === "cards"}
                        >
                            <LayoutGrid size={17} />
                            <span>Cards</span>
                        </button>

                        <button
                            type="button"
                            className={
                                viewMode === "list"
                                    ? "active"
                                    : ""
                            }
                            onClick={() => setViewMode("list")}
                            title="List View"
                            aria-label="List View"
                            aria-pressed={viewMode === "list"}
                        >
                            <List size={17} />
                            <span>List</span>
                        </button>

                    </div>

                </div>

            </div>


            {/* CARDS VIEW */}

            {viewMode === "cards" && (

                <div className="reports-cards-grid">

                    {loading ? (

                        <div className="reports-loading">
                            Loading reports...
                        </div>

                    ) : visibleReports.length ? (

                        visibleReports.map(report => (
                            <ReportCard
                                key={report.id}
                                report={report}
                            />
                        ))

                    ) : (

                        <div className="reports-empty glass-card">
                            <h3>No reports found</h3>
                            <p>
                                Try another search or reset your filters.
                            </p>
                        </div>

                    )}

                </div>

            )}


            {/* LIST VIEW */}

            {viewMode === "list" && (

                <div className="reports-list-view">

                    <ReportsTable
                        reports={visibleReports}
                        loading={loading}
                    />

                </div>

            )}


            {/* PAGINATION */}

            <ReportsPagination
                page={page}
                totalPages={totalPages}
                onPageChange={setPage}
            />

        </div>

    );

};

export default Reports;
