
import React, { useCallback, useEffect, useState } from "react";
import {
    Users,
    FileText,
    Sparkles,
    Clock,
    RefreshCw,
    ShieldCheck,
    Activity
} from "lucide-react";
import toast from "react-hot-toast";

import API from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";

import AdminStats from "./components/AdminStats";
import UserRegistrationChart from "./components/UserRegistrationChart";
import ReportAnalyticsChart from "./components/ReportAnalyticsChart";
import RecentUsers from "./components/RecentUsers";
import AdminActivity from "./components/AdminActivity";

import "./AdminDashboard.css";
import "./components/AdminDashboardComponents.css";

const extractPayload = (response) => {
    let data = response?.data;

    if (data?.data !== undefined) data = data.data;

    return data;
};

const extractArray = (response) => {
    const data = extractPayload(response);

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.results)) return data.results;
    if (Array.isArray(data?.users)) return data.users;
    if (Array.isArray(data?.reports)) return data.reports;
    if (Array.isArray(data?.matches)) return data.matches;

    return [];
};

const AdminDashboard = () => {
    const { user } = useAuth();

    const [users, setUsers] = useState([]);
    const [reports, setReports] = useState([]);
    const [matches, setMatches] = useState([]);
    const [statsData, setStatsData] = useState({});

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchAdminDashboard = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const results = await Promise.allSettled([
                API.get("/auth/users/"),
                API.get("/reports/"),
                API.get("/matching/"),
                API.get("/auth/users/stats/")
            ]);

            const [usersResult, reportsResult, matchesResult, statsResult] = results;

            if (usersResult.status === "fulfilled") {
                setUsers(extractArray(usersResult.value));
            }

            if (reportsResult.status === "fulfilled") {
                setReports(extractArray(reportsResult.value));
            }

            if (matchesResult.status === "fulfilled") {
                setMatches(extractArray(matchesResult.value));
            }

            if (statsResult.status === "fulfilled") {
                setStatsData(extractPayload(statsResult.value) || {});
            }

            const failures = results.filter(
                result => result.status === "rejected"
            );

            if (failures.length === results.length) {
                throw new Error("Unable to load admin dashboard data.");
            }

            if (failures.length > 0) {
                console.error("Some Admin APIs failed:", failures);
            }

        } catch (err) {
            console.error("Admin Dashboard Error:", err);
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
        fetchAdminDashboard();
    }, [fetchAdminDashboard]);

    const totalUsers = Number(
        statsData.total_users ??
        statsData.total ??
        statsData.total ??
        users.length
    );

    const activeUsers = Number(
        statsData.active_users ??
        statsData.active ??
        users.filter(item => item.is_active).length
    );

    const inactiveUsers = Number(
        statsData.inactive_users ??
        statsData.inactive ??
        users.filter(item => !item.is_active).length
    );

    const totalReports = reports.length;
    const totalMatches = matches.length;

    const pendingReports = reports.filter(
        item => item.status === "PENDING"
    ).length;

    const lostReports = reports.filter(
        item => item.report_type === "LOST"
    ).length;

    const foundReports = reports.filter(
        item => item.report_type === "FOUND"
    ).length;

    const approvedReports = reports.filter(
        item => item.status === "APPROVED"
    ).length;

    const stats = [
        {
            title: "Total Users",
            value: totalUsers,
            subtitle: "Registered platform users",
            icon: Users,
            color: "blue"
        },
        {
            title: "Active Users",
            value: activeUsers,
            subtitle: "Currently active accounts",
            icon: ShieldCheck,
            color: "green"
        },
        {
            title: "Total Reports",
            value: totalReports,
            subtitle: "Lost and found reports",
            icon: FileText,
            color: "purple"
        },
        {
            title: "AI Matches",
            value: totalMatches,
            subtitle: "Generated matching records",
            icon: Sparkles,
            color: "cyan"
        },
        {
            title: "Pending Reviews",
            value: pendingReports,
            subtitle: "Reports awaiting review",
            icon: Clock,
            color: "orange"
        },
        {
            title: "Inactive Users",
            value: inactiveUsers,
            subtitle: "Inactive accounts",
            icon: Activity,
            color: "red"
        }
    ];

    return (
        <div className="admin-dashboard">

            <div className="admin-dashboard-header">
                <div>
                    <span className="admin-eyebrow">
                        <ShieldCheck size={15} />
                        ADMIN CONTROL CENTER
                    </span>

                    <h1>
                        Welcome back, {user?.first_name || "Admin"}
                    </h1>

                    <p>
                        Monitor users, reports and platform activity
                        from one place.
                    </p>
                </div>

                <button
                    className="admin-refresh-btn"
                    onClick={fetchAdminDashboard}
                    disabled={loading}
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "admin-spinning" : ""}
                    />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="admin-dashboard-error">
                    <span>{error}</span>

                    <button onClick={fetchAdminDashboard}>
                        Retry
                    </button>
                </div>
            )}

            <div className="admin-section-heading">
                <div>
                    <h2>Platform Overview</h2>
                    <p>Key performance indicators</p>
                </div>
            </div>

            <AdminStats stats={stats} loading={loading} />

            <div className="admin-charts-grid">
                <UserRegistrationChart
                    users={users}
                    loading={loading}
                />

                <ReportAnalyticsChart
                    lost={lostReports}
                    found={foundReports}
                    approved={approvedReports}
                    pending={pendingReports}
                    loading={loading}
                />
            </div>

            <div className="admin-section-heading">
                <div>
                    <h2>Platform Activity</h2>
                    <p>Latest registrations and reports</p>
                </div>
            </div>

            <div className="admin-activity-grid">
                <RecentUsers
                    users={users}
                    loading={loading}
                />

                <AdminActivity
                    reports={reports}
                    matches={matches}
                    loading={loading}
                />
            </div>

            <div className="admin-dashboard-footer">
                <span>© {new Date().getFullYear()} Findora.</span>
                <span>Admin Control Center</span>
            </div>

        </div>
    );
};

export default AdminDashboard;
