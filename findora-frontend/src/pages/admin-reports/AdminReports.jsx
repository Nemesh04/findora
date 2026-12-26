import React, {
    useCallback,
    useEffect,
    useMemo,
    useState
} from "react";

import {
    ShieldCheck,
    RefreshCw,
    PackageCheck,
    Clock3,
    CheckCircle2,
    Circle,
    ArrowRightLeft
} from "lucide-react";

import toast from "react-hot-toast";

import API from "../../services/api";

import ReportStats from "./components/ReportStats";
import ReportFilters from "./components/ReportFilters";
import ReportTable from "./components/ReportTable";
import ReportDetailsModal from "./components/ReportDetailsModal";

import "./AdminReports.css";
import "./components/AdminReportComponents.css";


const AdminReports = () => {

    const [reports, setReports] = useState([]);
    const [handovers, setHandovers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [handoverLoading, setHandoverLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("ALL");
    const [type, setType] = useState("ALL");

    const [selectedReport, setSelectedReport] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);


    // ==========================================
    // FETCH REPORTS
    // ==========================================

    const fetchReports = useCallback(async () => {

        setLoading(true);

        try {

            const response = await API.get("/reports/");

            const payload = response.data?.data ?? response.data;

            const list = Array.isArray(payload)
                ? payload
                : payload?.results || [];

            setReports(list);

        } catch (error) {

            console.error("Admin Reports Error:", error);

            toast.error(
                error.response?.data?.message ||
                "Unable to load reports."
            );

        } finally {

            setLoading(false);

        }

    }, []);


    // ==========================================
    // FETCH HANDOVER DATA
    // ==========================================

    const fetchHandovers = useCallback(async () => {

        setHandoverLoading(true);

        try {

            const response = await API.get(
                "/matching/admin/handover/"
            );

            const payload = response.data?.data ?? response.data;

            const list = Array.isArray(payload)
                ? payload
                : payload?.results || [];

            setHandovers(list);

        } catch (error) {

            console.error("Handover Monitoring Error:", error);

            toast.error(
                error.response?.data?.message ||
                "Unable to load handover monitoring."
            );

        } finally {

            setHandoverLoading(false);

        }

    }, []);


    // ==========================================
    // INITIAL LOAD
    // ==========================================

    useEffect(() => {

        fetchReports();
        fetchHandovers();

    }, [fetchReports, fetchHandovers]);


    // ==========================================
    // REPORT STATS
    // ==========================================

    const stats = useMemo(() => ({

        total: reports.length,

        pending: reports.filter(
            item => item.status === "PENDING"
        ).length,

        approved: reports.filter(
            item => item.status === "APPROVED"
        ).length,

        rejected: reports.filter(
            item => item.status === "REJECTED"
        ).length,

        resolved: reports.filter(
            item => item.status === "RESOLVED"
        ).length

    }), [reports]);


    // ==========================================
    // HANDOVER STATS
    // ==========================================

    const handoverStats = useMemo(() => ({

        total: handovers.length,

        waiting: handovers.filter(
            item => item.handover_status !== "COMPLETED"
        ).length,

        foundConfirmed: handovers.filter(
            item => item.found_confirmed
        ).length,

        lostConfirmed: handovers.filter(
            item => item.lost_confirmed
        ).length,

        completed: handovers.filter(
            item => item.handover_status === "COMPLETED"
        ).length

    }), [handovers]);


    // ==========================================
    // FILTER REPORTS
    // ==========================================

    const filteredReports = useMemo(() => {

        return reports.filter(item => {

            const query = search.trim().toLowerCase();

            const matchesSearch = !query || [

                item.title,
                item.item_name,
                item.description,
                item.location,
                item.email,
                item.reporter_name,
                item.category_name

            ].some(value =>
                String(value || "").toLowerCase().includes(query)
            );

            const matchesStatus =
                status === "ALL" || item.status === status;

            const matchesType =
                type === "ALL" || item.report_type === type;

            return matchesSearch && matchesStatus && matchesType;

        });

    }, [reports, search, status, type]);


    // ==========================================
    // OPEN REPORT DETAILS
    // ==========================================

    const openDetails = async (report) => {

        setSelectedReport(report);
        setDetailLoading(true);

        try {

            const response = await API.get(
                `/reports/${report.id}/`
            );

            const payload = response.data?.data ?? response.data;

            setSelectedReport(payload);

        } catch (error) {

            console.error("Report Detail Error:", error);

            toast.error("Unable to load report details.");

        } finally {

            setDetailLoading(false);

        }

    };


    // ==========================================
    // MODERATE REPORT
    // ==========================================

    const moderateReport = async (
        reportId,
        newStatus,
        rejectionReason = ""
    ) => {

        setActionLoading(true);

        try {

            const response = await API.patch(
                `/reports/${reportId}/moderate/`,
                {
                    status: newStatus,

                    ...(newStatus === "REJECTED"
                        ? {
                            rejection_reason: rejectionReason
                        }
                        : {})
                }
            );

            const payload = response.data?.data ?? response.data;

            setReports(previous =>
                previous.map(item =>
                    item.id === reportId
                        ? {
                            ...item,
                            ...(payload || {}),
                            status: newStatus
                        }
                        : item
                )
            );

            if (selectedReport?.id === reportId) {

                setSelectedReport(previous => ({
                    ...previous,
                    ...(payload || {}),
                    status: newStatus
                }));

            }

            toast.success(
                response.data?.message ||
                `Report ${newStatus.toLowerCase()} successfully.`
            );

            await fetchReports();

        } catch (error) {

            console.error("Moderation Error:", error);

            toast.error(
                error.response?.data?.message ||
                error.response?.data?.detail ||
                "Unable to update report status."
            );

        } finally {

            setActionLoading(false);

        }

    };


    // ==========================================
    // REFRESH ALL
    // ==========================================

    const refreshAll = async () => {

        await Promise.all([
            fetchReports(),
            fetchHandovers()
        ]);

        toast.success("Report management data refreshed.");

    };


    // ==========================================
    // HANDOVER STATUS LABEL
    // ==========================================

    const getHandoverLabel = (item) => {

        if (item.handover_status === "COMPLETED") {
            return "Completed";
        }

        if (item.found_confirmed && !item.lost_confirmed) {
            return "Waiting for Lost User";
        }

        if (item.lost_confirmed && !item.found_confirmed) {
            return "Waiting for Found User";
        }

        return "Waiting for Both";

    };


    return (

        <div className="admin-reports-page">

            {/* ==================================
                HEADER
            ================================== */}

            <div className="admin-reports-header">

                <div>

                    <div className="admin-reports-eyebrow">

                        <ShieldCheck size={15} />

                        ADMIN MODERATION

                    </div>

                    <h1>Report Management</h1>

                    <p>
                        Review, approve and manage all lost and found reports.
                    </p>

                </div>


                <button
                    className="admin-reports-refresh"
                    onClick={refreshAll}
                    disabled={loading || handoverLoading}
                >

                    <RefreshCw
                        size={17}
                        className={
                            loading || handoverLoading
                                ? "admin-report-spin"
                                : ""
                        }
                    />

                    Refresh

                </button>

            </div>


            {/* ==================================
                REPORT MANAGEMENT
            ================================== */}

            <ReportStats
                stats={stats}
                loading={loading}
            />

            <ReportFilters
                search={search}
                setSearch={setSearch}
                status={status}
                setStatus={setStatus}
                type={type}
                setType={setType}
                resultCount={filteredReports.length}
            />

            <ReportTable
                reports={filteredReports}
                loading={loading}
                onView={openDetails}
            />


            {/* ==================================
                HANDOVER MONITORING
            ================================== */}

            <section className="admin-handover-section">

                <div className="admin-handover-header">

                    <div>

                        <div className="admin-handover-eyebrow">

                            <ArrowRightLeft size={15} />

                            RECOVERY MANAGEMENT

                        </div>

                        <h2>Handover Monitoring</h2>

                        <p>
                            Monitor item return confirmations from both participants.
                        </p>

                    </div>

                    <button
                        className="admin-handover-refresh"
                        onClick={fetchHandovers}
                        disabled={handoverLoading}
                    >

                        <RefreshCw
                            size={15}
                            className={
                                handoverLoading
                                    ? "admin-report-spin"
                                    : ""
                            }
                        />

                        Refresh

                    </button>

                </div>


                {/* HANDOVER STAT CARDS */}

                <div className="admin-handover-stats">

                    <div className="admin-handover-stat">

                        <div className="admin-handover-stat-icon blue">
                            <PackageCheck size={19} />
                        </div>

                        <div>
                            <span>Total Accepted Matches</span>
                            <strong>{handoverLoading ? "—" : handoverStats.total}</strong>
                        </div>

                    </div>


                    <div className="admin-handover-stat">

                        <div className="admin-handover-stat-icon orange">
                            <Clock3 size={19} />
                        </div>

                        <div>
                            <span>Awaiting Confirmation</span>
                            <strong>{handoverLoading ? "—" : handoverStats.waiting}</strong>
                        </div>

                    </div>


                    <div className="admin-handover-stat">

                        <div className="admin-handover-stat-icon cyan">
                            <CheckCircle2 size={19} />
                        </div>

                        <div>
                            <span>Found User Confirmed</span>
                            <strong>{handoverLoading ? "—" : handoverStats.foundConfirmed}</strong>
                        </div>

                    </div>


                    <div className="admin-handover-stat">

                        <div className="admin-handover-stat-icon purple">
                            <CheckCircle2 size={19} />
                        </div>

                        <div>
                            <span>Lost User Confirmed</span>
                            <strong>{handoverLoading ? "—" : handoverStats.lostConfirmed}</strong>
                        </div>

                    </div>


                    <div className="admin-handover-stat">

                        <div className="admin-handover-stat-icon green">
                            <PackageCheck size={19} />
                        </div>

                        <div>
                            <span>Completed Recovery</span>
                            <strong>{handoverLoading ? "—" : handoverStats.completed}</strong>
                        </div>

                    </div>

                </div>


                {/* HANDOVER TABLE */}

                <div className="admin-handover-table-wrapper">

                    <div className="admin-handover-table-heading">

                        <div>
                            <h3>Accepted Match Records</h3>
                            <p>
                                Both users must confirm before reports are resolved.
                            </p>
                        </div>

                        <span className="admin-handover-count">
                            {handoverStats.total} Records
                        </span>

                    </div>


                    {handoverLoading ? (

                        <div className="admin-handover-empty">
                            <RefreshCw
                                size={22}
                                className="admin-report-spin"
                            />
                            <span>Loading handover records...</span>
                        </div>

                    ) : handovers.length === 0 ? (

                        <div className="admin-handover-empty">

                            <PackageCheck size={30} />

                            <strong>No accepted matches found</strong>

                            <span>
                                Handover records will appear here after a match is accepted.
                            </span>

                        </div>

                    ) : (

                        <div className="admin-handover-table-scroll">

                            <table className="admin-handover-table">

                                <thead>

                                    <tr>
                                        <th>Match / Item</th>
                                        <th>Found User</th>
                                        <th>Lost User</th>
                                        <th>Found Confirmation</th>
                                        <th>Received Confirmation</th>
                                        <th>Handover Status</th>
                                    </tr>

                                </thead>


                                <tbody>

                                    {handovers.map(item => (

                                        <tr key={item.id}>

                                            <td>

                                                <div className="admin-handover-item">

                                                    <strong>
                                                        {item.lost_report_title || "Lost Item"}
                                                    </strong>

                                                    <span>
                                                        Match #{item.id}
                                                    </span>

                                                    <small>
                                                        {item.found_report_title || "Found Item"}
                                                    </small>

                                                </div>

                                            </td>


                                            <td>
                                                <span className="admin-handover-user">
                                                    {item.found_user_name || "Unknown"}
                                                </span>
                                            </td>


                                            <td>
                                                <span className="admin-handover-user">
                                                    {item.lost_user_name || "Unknown"}
                                                </span>
                                            </td>


                                            <td>

                                                <span className={
                                                    `admin-handover-confirmation ${
                                                        item.found_confirmed
                                                            ? "confirmed"
                                                            : "waiting"
                                                    }`
                                                }>

                                                    {item.found_confirmed
                                                        ? <CheckCircle2 size={15} />
                                                        : <Circle size={15} />
                                                    }

                                                    {item.found_confirmed
                                                        ? "Confirmed"
                                                        : "Pending"
                                                    }

                                                </span>

                                            </td>


                                            <td>

                                                <span className={
                                                    `admin-handover-confirmation ${
                                                        item.lost_confirmed
                                                            ? "confirmed"
                                                            : "waiting"
                                                    }`
                                                }>

                                                    {item.lost_confirmed
                                                        ? <CheckCircle2 size={15} />
                                                        : <Circle size={15} />
                                                    }

                                                    {item.lost_confirmed
                                                        ? "Confirmed"
                                                        : "Pending"
                                                    }

                                                </span>

                                            </td>


                                            <td>

                                                <span className={
                                                    `admin-handover-status ${
                                                        item.handover_status === "COMPLETED"
                                                            ? "completed"
                                                            : "pending"
                                                    }`
                                                }>

                                                    {item.handover_status === "COMPLETED"
                                                        ? "Completed"
                                                        : getHandoverLabel(item)
                                                    }

                                                </span>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </section>


            {/* ==================================
                REPORT DETAILS MODAL
            ================================== */}

            {selectedReport && (

                <ReportDetailsModal
                    report={selectedReport}
                    loading={detailLoading}
                    actionLoading={actionLoading}
                    onClose={() => setSelectedReport(null)}
                    onModerate={moderateReport}
                />

            )}

        </div>

    );

};

export default AdminReports;