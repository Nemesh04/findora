
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FileText,
    Search,
    Sparkles,
    Clock,
    Plus,
    ArrowRight,
    RefreshCw,
    MapPin,
    CalendarDays,
    CheckCircle2,
    AlertCircle,
    PackageSearch,
    HandHelping,
    LayoutDashboard
} from "lucide-react";

import API from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import "./UserDashboard.css";

const extractPayload = (response) => {
    let data = response?.data;

    if (data?.data !== undefined) {
        data = data.data;
    }

    return data;
};

const extractArray = (response) => {
    const data = extractPayload(response);

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.results)) return data.results;
    if (Array.isArray(data?.reports)) return data.reports;
    if (Array.isArray(data?.matches)) return data.matches;

    return [];
};

const getOwnerId = (report) => {
    return (
        report?.user?.id ??
        report?.user_id ??
        report?.owner?.id ??
        report?.owner_id ??
        null
    );
};

const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
};

const getStatusClass = (status) => {
    switch (status?.toUpperCase()) {
        case "APPROVED":
        case "ACCEPTED":
            return "user-status-approved";

        case "REJECTED":
            return "user-status-rejected";

        case "PENDING":
            return "user-status-pending";

        default:
            return "user-status-default";
    }
};

const UserDashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [reports, setReports] = useState([]);
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboardData = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const results = await Promise.allSettled([
                API.get("/reports/"),
                API.get("/matching/")
            ]);

            const [reportsResult, matchesResult] = results;

            if (reportsResult.status === "fulfilled") {
                setReports(extractArray(reportsResult.value));
            }

            if (matchesResult.status === "fulfilled") {
                setMatches(extractArray(matchesResult.value));
            }

            const failures = results.filter(
                result => result.status === "rejected"
            );

            if (failures.length === results.length) {
                throw new Error("Unable to load dashboard data.");
            }

            if (failures.length > 0) {
                console.error("Some dashboard APIs failed:", failures);
                setError("Some dashboard information could not be loaded.");
            }

        } catch (err) {
            console.error("User Dashboard Error:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to load dashboard."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    const myReports = useMemo(() => {
        if (!user?.id) return [];

        return reports.filter(
            report => String(getOwnerId(report)) === String(user.id)
        );
    }, [reports, user]);

    const lostReports = myReports.filter(
        report => report.report_type === "LOST"
    );

    const foundReports = myReports.filter(
        report => report.report_type === "FOUND"
    );

    const pendingReports = myReports.filter(
        report => report.status === "PENDING"
    );

    const stats = [
        {
            title: "My Lost Reports",
            value: lostReports.length,
            description: "Items you have lost",
            icon: Search,
            color: "blue"
        },
        {
            title: "My Found Reports",
            value: foundReports.length,
            description: "Items you have found",
            icon: HandHelping,
            color: "green"
        },
        {
            title: "AI Matches",
            value: matches.length,
            description: "Potential matching records",
            icon: Sparkles,
            color: "purple"
        },
        {
            title: "Pending Reports",
            value: pendingReports.length,
            description: "Awaiting approval",
            icon: Clock,
            color: "orange"
        }
    ];

    const recentReports = [...myReports]
        .sort(
            (a, b) =>
                new Date(b.created_at || 0) -
                new Date(a.created_at || 0)
        )
        .slice(0, 5);

    const recentMatches = [...matches]
        .sort(
            (a, b) =>
                new Date(b.created_at || 0) -
                new Date(a.created_at || 0)
        )
        .slice(0, 5);

    return (
        <div className="user-dashboard">

            {/* HEADER */}
            <div className="user-dashboard-header">
                <div>
                    <span className="user-dashboard-eyebrow">
                        <LayoutDashboard size={15} />
                        PERSONAL DASHBOARD
                    </span>

                    <h1>
                        Welcome back,{" "}
                        {user?.first_name || user?.username || "User"}!
                    </h1>

                    <p>
                        Track your lost and found reports and discover
                        potential matches with Findora AI.
                    </p>
                </div>

                <button
                    className="user-refresh-btn"
                    onClick={fetchDashboardData}
                    disabled={loading}
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "user-spinning" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* ERROR */}
            {error && (
                <div className="user-dashboard-error">
                    <AlertCircle size={18} />
                    <span>{error}</span>

                    <button onClick={fetchDashboardData}>
                        Retry
                    </button>
                </div>
            )}

            {/* QUICK ACTIONS */}
            <section className="user-quick-actions">
                <div className="user-section-heading">
                    <div>
                        <h2>Quick Actions</h2>
                        <p>What would you like to do today?</p>
                    </div>
                </div>

                <div className="user-action-grid">

                    <button
                        className="user-action-card user-action-lost"
                        onClick={() => navigate("/reports/create")}
                    >
                        <span className="user-action-icon">
                            <Search size={22} />
                        </span>

                        <span className="user-action-content">
                            <strong>Report Lost Item</strong>
                            <small>Tell us about something you lost.</small>
                        </span>

                        <ArrowRight size={19} />
                    </button>

                    <button
                        className="user-action-card user-action-found"
                        onClick={() => navigate("/reports/create")}
                    >
                        <span className="user-action-icon">
                            <HandHelping size={22} />
                        </span>

                        <span className="user-action-content">
                            <strong>Report Found Item</strong>
                            <small>Help someone recover their item.</small>
                        </span>

                        <ArrowRight size={19} />
                    </button>

                    <button
                        className="user-action-card user-action-matches"
                        onClick={() => navigate("/matching")}
                    >
                        <span className="user-action-icon">
                            <Sparkles size={22} />
                        </span>

                        <span className="user-action-content">
                            <strong>Explore AI Matches</strong>
                            <small>Find possible matches for your reports.</small>
                        </span>

                        <ArrowRight size={19} />
                    </button>

                </div>
            </section>

            {/* STATISTICS */}
            <section className="user-stats-section">
                <div className="user-section-heading">
                    <div>
                        <h2>My Overview</h2>
                        <p>Your personal activity at a glance.</p>
                    </div>
                </div>

                <div className="user-stats-grid">
                    {stats.map((item, index) => {
                        const Icon = item.icon;

                        return (
                            <div
                                className="user-stat-card"
                                key={index}
                            >
                                <div className="user-stat-top">
                                    <div className={`user-stat-icon ${item.color}`}>
                                        <Icon size={21} />
                                    </div>

                                    <span className="user-stat-label">
                                        {item.title}
                                    </span>
                                </div>

                                <h3>
                                    {loading ? "—" : item.value}
                                </h3>

                                <p>{item.description}</p>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* RECENT ACTIVITY */}
            <section className="user-dashboard-section">
                <div className="user-section-heading">
                    <div>
                        <h2>My Recent Reports</h2>
                        <p>Recently submitted lost and found reports.</p>
                    </div>

                    <button
                        className="user-view-all"
                        onClick={() => navigate("/reports")}
                    >
                        View All <ArrowRight size={16} />
                    </button>
                </div>

                <div className="user-dashboard-panel">
                    {loading ? (
                        <div className="user-dashboard-loading">
                            Loading your reports...
                        </div>
                    ) : recentReports.length === 0 ? (
                        <div className="user-empty-state">
                            <div className="user-empty-icon">
                                <PackageSearch size={30} />
                            </div>

                            <h3>No reports yet</h3>

                            <p>
                                Your lost and found reports will appear here.
                            </p>

                            <button
                                onClick={() => navigate("/reports/create")}
                            >
                                <Plus size={17} />
                                Create Your First Report
                            </button>
                        </div>
                    ) : (
                        <div className="user-report-list">
                            {recentReports.map(report => (
                                <div
                                    className="user-report-item"
                                    key={report.id}
                                    onClick={() => navigate(`/reports/${report.id}`)}
                                >
                                    <div className={`user-report-icon ${
                                        report.report_type === "LOST"
                                            ? "lost"
                                            : "found"
                                    }`}>
                                        {report.report_type === "LOST"
                                            ? <Search size={20} />
                                            : <HandHelping size={20} />
                                        }
                                    </div>

                                    <div className="user-report-info">
                                        <h3>
                                            {report.title || "Untitled Report"}
                                        </h3>

                                        <div className="user-report-meta">
                                            <span>
                                                <MapPin size={13} />
                                                {report.city || report.location || "Location unavailable"}
                                            </span>

                                            <span>
                                                <CalendarDays size={13} />
                                                {formatDate(report.created_at)}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="user-report-right">
                                        <span className={`user-report-type ${
                                            report.report_type === "LOST"
                                                ? "lost"
                                                : "found"
                                        }`}>
                                            {report.report_type || "REPORT"}
                                        </span>

                                        <span className={`user-status ${getStatusClass(report.status)}`}>
                                            {report.status || "UNKNOWN"}
                                        </span>
                                    </div>

                                    <ArrowRight
                                        size={17}
                                        className="user-report-arrow"
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* AI MATCHES */}
            <section className="user-dashboard-section">
                <div className="user-section-heading">
                    <div>
                        <h2>Recent AI Matches</h2>
                        <p>Potential lost and found item matches.</p>
                    </div>

                    <button
                        className="user-view-all"
                        onClick={() => navigate("/matching")}
                    >
                        View All <ArrowRight size={16} />
                    </button>
                </div>

                <div className="user-dashboard-panel">
                    {loading ? (
                        <div className="user-dashboard-loading">
                            Loading AI matches...
                        </div>
                    ) : recentMatches.length === 0 ? (
                        <div className="user-empty-state">
                            <div className="user-empty-icon purple">
                                <Sparkles size={30} />
                            </div>

                            <h3>No matches available</h3>

                            <p>
                                AI-generated matches will appear here when
                                potential matching reports are found.
                            </p>

                            <button
                                onClick={() => navigate("/matching")}
                            >
                                Explore Matching
                                <ArrowRight size={17} />
                            </button>
                        </div>
                    ) : (
                        <div className="user-match-list">
                            {recentMatches.map(match => (
                                <div
                                    className="user-match-item"
                                    key={match.id}
                                    onClick={() => navigate(`/matching/${match.id}`)}
                                >
                                    <div className="user-match-icon">
                                        <Sparkles size={21} />
                                    </div>

                                    <div className="user-match-info">
                                        <h3>
                                            {match.lost_report_title ||
                                                "Lost Item"}{" "}
                                            <span>↔</span>{" "}
                                            {match.found_report_title ||
                                                "Found Item"}
                                        </h3>

                                        <p>
                                            Match #{match.id}
                                            {" · "}
                                            {formatDate(match.created_at)}
                                        </p>
                                    </div>

                                    <div className="user-match-right">
                                        {match.total_score !== undefined && (
                                            <span className="user-match-score">
                                                {match.total_score}% Match
                                            </span>
                                        )}

                                        <span className={`user-status ${getStatusClass(match.status)}`}>
                                            {match.status || "PENDING"}
                                        </span>
                                    </div>

                                    <ArrowRight
                                        size={17}
                                        className="user-report-arrow"
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* FOOTER */}
            <div className="user-dashboard-footer">
                <span>© {new Date().getFullYear()} Findora.</span>
                <span>
                    <CheckCircle2 size={14} />
                    Smart Lost & Found Platform
                </span>
            </div>

        </div>
    );
};

export default UserDashboard;
