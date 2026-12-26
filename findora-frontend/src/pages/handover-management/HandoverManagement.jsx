
import React, {
    useCallback,
    useEffect,
    useMemo,
    useState
} from "react";

import {
    Handshake,
    RefreshCw,
    Search,
    CheckCircle2,
    Clock3,
    PackageCheck,
    Users,
    MapPin,
    CalendarDays,
    X,
    ArrowRight,
    Circle,
    Eye,
    ShieldCheck
} from "lucide-react";

import toast from "react-hot-toast";
import API from "../../services/api";

import "./HandoverManagement.css";


const HandoverManagement = () => {

    const [handovers, setHandovers] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [selectedHandover, setSelectedHandover] = useState(null);


    // ==========================================
    // FETCH HANDOVERS
    // ==========================================

    const fetchHandovers = useCallback(async () => {

        setLoading(true);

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

            console.error("Handover Management Error:", error);

            toast.error(
                error.response?.data?.message ||
                "Unable to load handover records."
            );

        } finally {

            setLoading(false);

        }

    }, []);


    useEffect(() => {
        fetchHandovers();
    }, [fetchHandovers]);


    // ==========================================
    // STATISTICS
    // ==========================================

    const stats = useMemo(() => {

        const completed = handovers.filter(
            item => item.handover_status === "COMPLETED"
        );

        const pending = handovers.filter(
            item => item.handover_status !== "COMPLETED"
        );

        const foundConfirmed = handovers.filter(
            item => item.found_confirmed
        );

        const lostConfirmed = handovers.filter(
            item => item.lost_confirmed
        );

        return {
            total: handovers.length,
            pending: pending.length,
            completed: completed.length,
            foundConfirmed: foundConfirmed.length,
            lostConfirmed: lostConfirmed.length
        };

    }, [handovers]);


    // ==========================================
    // STATUS LABEL
    // ==========================================

    const getStatus = (item) => {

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


    // ==========================================
    // FILTER HANDOVERS
    // ==========================================

    const filteredHandovers = useMemo(() => {

        const query = search.trim().toLowerCase();

        return handovers.filter(item => {

            const matchesSearch = !query || [

                item.id,
                item.lost_report_title,
                item.found_report_title,
                item.lost_user_name,
                item.found_user_name,
                item.found_report_location,
                item.found_report_city

            ].some(value =>
                String(value || "").toLowerCase().includes(query)
            );

            const isCompleted =
                item.handover_status === "COMPLETED";

            const matchesStatus =
                statusFilter === "ALL" ||
                (statusFilter === "COMPLETED" && isCompleted) ||
                (statusFilter === "PENDING" && !isCompleted);

            return matchesSearch && matchesStatus;

        });

    }, [handovers, search, statusFilter]);


    // ==========================================
    // DATE FORMAT
    // ==========================================

    const formatDate = (date) => {

        if (!date) return "Not confirmed";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not available";
        }

        return parsedDate.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });

    };


    // ==========================================
    // CONFIRMATION ITEM
    // ==========================================

    const ConfirmationItem = ({
        title,
        name,
        confirmed,
        date,
        description
    }) => (

        <div className={`handover-confirmation-card ${confirmed ? "is-confirmed" : ""}`}>

            <div className="handover-confirmation-icon">

                {confirmed
                    ? <CheckCircle2 size={21} />
                    : <Clock3 size={21} />
                }

            </div>

            <div className="handover-confirmation-info">

                <div className="handover-confirmation-top">

                    <strong>{title}</strong>

                    <span className={confirmed ? "confirmed" : "waiting"}>
                        {confirmed ? "Confirmed" : "Pending"}
                    </span>

                </div>

                <p>{name || "Unknown User"}</p>

                <small>{description}</small>

                <div className="handover-confirmation-date">
                    <CalendarDays size={13} />
                    {confirmed ? formatDate(date) : "Awaiting confirmation"}
                </div>

            </div>

        </div>

    );


    // ==========================================
    // HANDOVER DETAILS MODAL
    // ==========================================

    const HandoverDetailsModal = ({ item, onClose }) => {

        if (!item) return null;

        return (

            <div
                className="handover-modal-overlay"
                onClick={onClose}
            >

                <div
                    className="handover-detail-modal"
                    onClick={event => event.stopPropagation()}
                >

                    <div className="handover-modal-header">

                        <div className="handover-modal-heading">

                            <div className="handover-modal-icon">
                                <Handshake size={23} />
                            </div>

                            <div>
                                <h2>Handover Details</h2>
                                <p>Match #{item.id} · Recovery record</p>
                            </div>

                        </div>

                        <button
                            className="handover-modal-close"
                            onClick={onClose}
                            aria-label="Close details"
                        >
                            <X size={20} />
                        </button>

                    </div>


                    <div className="handover-modal-body">

                        {/* STATUS */}

                        <div className="handover-detail-status">

                            <div>
                                <span>Current Status</span>
                                <strong>{getStatus(item)}</strong>
                            </div>

                            <span className={
                                item.handover_status === "COMPLETED"
                                    ? "handover-status-badge completed"
                                    : "handover-status-badge pending"
                            }>
                                {item.handover_status === "COMPLETED"
                                    ? "Completed"
                                    : "In Progress"
                                }
                            </span>

                        </div>


                        {/* ITEM DETAILS */}

                        <div className="handover-detail-section">

                            <h3>
                                <PackageCheck size={17} />
                                Item Information
                            </h3>

                            <div className="handover-item-details">

                                <div>
                                    <span>Lost Item</span>
                                    <strong>
                                        {item.lost_report_title || "Not available"}
                                    </strong>
                                </div>

                                <div>
                                    <span>Found Item</span>
                                    <strong>
                                        {item.found_report_title || "Not available"}
                                    </strong>
                                </div>

                                <div>
                                    <span>Found Item Location</span>
                                    <strong>
                                        <MapPin size={14} />
                                        {[
                                            item.found_report_location,
                                            item.found_report_city
                                        ].filter(Boolean).join(", ") || "Not available"}
                                    </strong>
                                </div>

                                <div>
                                    <span>Match Score</span>
                                    <strong>{item.total_score ?? 0}%</strong>
                                </div>

                            </div>

                            {item.found_report_description && (

                                <div className="handover-description">

                                    <span>Found Item Description</span>

                                    <p>{item.found_report_description}</p>

                                </div>

                            )}

                        </div>


                        {/* USERS */}

                        <div className="handover-detail-section">

                            <h3>
                                <Users size={17} />
                                Participants
                            </h3>

                            <div className="handover-participants">

                                <div className="handover-participant">

                                    <div className="handover-participant-avatar found">
                                        {(item.found_user_name || "F").charAt(0).toUpperCase()}
                                    </div>

                                    <div>
                                        <span>Found Item Owner</span>
                                        <strong>{item.found_user_name || "Unknown"}</strong>
                                    </div>

                                </div>


                                <ArrowRight size={18} className="handover-participant-arrow" />


                                <div className="handover-participant">

                                    <div className="handover-participant-avatar lost">
                                        {(item.lost_user_name || "L").charAt(0).toUpperCase()}
                                    </div>

                                    <div>
                                        <span>Lost Item Owner</span>
                                        <strong>{item.lost_user_name || "Unknown"}</strong>
                                    </div>

                                </div>

                            </div>

                        </div>


                        {/* CONFIRMATIONS */}

                        <div className="handover-detail-section">

                            <h3>
                                <ShieldCheck size={17} />
                                Handover Confirmations
                            </h3>

                            <div className="handover-confirmation-list">

                                <ConfirmationItem
                                    title="Found User Confirmation"
                                    name={item.found_user_name}
                                    confirmed={item.found_confirmed}
                                    date={item.found_confirmed_at}
                                    description="Confirms that the item was handed over."
                                />

                                <ConfirmationItem
                                    title="Lost User Confirmation"
                                    name={item.lost_user_name}
                                    confirmed={item.lost_confirmed}
                                    date={item.lost_confirmed_at}
                                    description="Confirms that the lost item was received."
                                />

                            </div>

                        </div>


                        {/* COMPLETION */}

                        <div className="handover-completion-info">

                            <CheckCircle2 size={19} />

                            <div>
                                <strong>
                                    {item.handover_status === "COMPLETED"
                                        ? "Recovery Successfully Completed"
                                        : "Recovery Awaiting Completion"
                                    }
                                </strong>

                                <p>
                                    {item.handover_status === "COMPLETED"
                                        ? `Completed on ${formatDate(item.handover_completed_at)}`
                                        : "Both participants must confirm the handover to complete recovery."
                                    }
                                </p>
                            </div>

                        </div>

                    </div>


                    <div className="handover-modal-footer">

                        <button
                            className="handover-modal-done"
                            onClick={onClose}
                        >
                            Close Details
                        </button>

                    </div>

                </div>

            </div>

        );

    };


    // ==========================================
    // RENDER
    // ==========================================

    return (

        <div className="handover-management-page">

            {/* HEADER */}

            <div className="handover-page-header">

                <div>

                    <div className="handover-page-eyebrow">
                        <Handshake size={15} />
                        ADMIN CONTROL CENTER
                    </div>

                    <h1>Handover Management</h1>

                    <p>
                        Monitor item recovery, participant confirmations and completed handovers.
                    </p>

                </div>


                <button
                    className="handover-refresh-button"
                    onClick={fetchHandovers}
                    disabled={loading}
                >

                    <RefreshCw
                        size={17}
                        className={loading ? "handover-spinning" : ""}
                    />

                    Refresh

                </button>

            </div>


            {/* STATISTICS */}

            <div className="handover-stats-grid">

                <div className="handover-stat-card">

                    <div className="handover-stat-icon blue">
                        <Handshake size={21} />
                    </div>

                    <div>
                        <span>Total Handovers</span>
                        <strong>{loading ? "—" : stats.total}</strong>
                        <small>Accepted matches</small>
                    </div>

                </div>


                <div className="handover-stat-card">

                    <div className="handover-stat-icon orange">
                        <Clock3 size={21} />
                    </div>

                    <div>
                        <span>Pending</span>
                        <strong>{loading ? "—" : stats.pending}</strong>
                        <small>Awaiting confirmation</small>
                    </div>

                </div>


                <div className="handover-stat-card">

                    <div className="handover-stat-icon green">
                        <PackageCheck size={21} />
                    </div>

                    <div>
                        <span>Completed</span>
                        <strong>{loading ? "—" : stats.completed}</strong>
                        <small>Successfully recovered</small>
                    </div>

                </div>


                <div className="handover-stat-card">

                    <div className="handover-stat-icon cyan">
                        <CheckCircle2 size={21} />
                    </div>

                    <div>
                        <span>Found Confirmations</span>
                        <strong>{loading ? "—" : stats.foundConfirmed}</strong>
                        <small>Found owners confirmed</small>
                    </div>

                </div>


                <div className="handover-stat-card">

                    <div className="handover-stat-icon purple">
                        <Users size={21} />
                    </div>

                    <div>
                        <span>Lost Confirmations</span>
                        <strong>{loading ? "—" : stats.lostConfirmed}</strong>
                        <small>Lost owners confirmed</small>
                    </div>

                </div>

            </div>


            {/* TABLE SECTION */}

            <section className="handover-records-section">

                <div className="handover-records-header">

                    <div>
                        <h2>Handover Records</h2>
                        <p>
                            View and monitor all accepted item recovery matches.
                        </p>
                    </div>

                    <span className="handover-record-count">
                        {loading ? "—" : filteredHandovers.length} Records
                    </span>

                </div>


                {/* FILTERS */}

                <div className="handover-filters">

                    <div className="handover-search">

                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search item, user or match ID..."
                            value={search}
                            onChange={event => setSearch(event.target.value)}
                        />

                        {search && (
                            <button onClick={() => setSearch("")}>
                                <X size={15} />
                            </button>
                        )}

                    </div>


                    <div className="handover-filter-tabs">

                        {[
                            { label: "All", value: "ALL" },
                            { label: "Pending", value: "PENDING" },
                            { label: "Completed", value: "COMPLETED" }
                        ].map(tab => (

                            <button
                                key={tab.value}
                                className={statusFilter === tab.value ? "active" : ""}
                                onClick={() => setStatusFilter(tab.value)}
                            >
                                {tab.label}
                            </button>

                        ))}

                    </div>

                </div>


                {/* TABLE */}

                <div className="handover-table-wrapper">

                    {loading ? (

                        <div className="handover-empty-state">
                            <RefreshCw size={25} className="handover-spinning" />
                            <strong>Loading handover records...</strong>
                            <p>Please wait while we fetch the data.</p>
                        </div>

                    ) : filteredHandovers.length === 0 ? (

                        <div className="handover-empty-state">

                            <PackageCheck size={35} />

                            <strong>
                                {handovers.length === 0
                                    ? "No handover records found"
                                    : "No matching records"
                                }
                            </strong>

                            <p>
                                {handovers.length === 0
                                    ? "Accepted matches will appear here."
                                    : "Try changing your search or status filter."
                                }
                            </p>

                        </div>

                    ) : (

                        <div className="handover-table-scroll">

                            <table className="handover-table">

                                <thead>
                                    <tr>
                                        <th>Item / Match</th>
                                        <th>Found User</th>
                                        <th>Lost User</th>
                                        <th>Found Confirmation</th>
                                        <th>Lost Confirmation</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>


                                <tbody>

                                    {filteredHandovers.map(item => (

                                        <tr key={item.id}>

                                            <td>
                                                <div className="handover-table-item">

                                                    <strong>
                                                        {item.lost_report_title || "Lost Item"}
                                                    </strong>

                                                    <span>
                                                        Match #{item.id}
                                                    </span>

                                                    <small>
                                                        Found: {item.found_report_title || "Not available"}
                                                    </small>

                                                </div>
                                            </td>


                                            <td>
                                                <div className="handover-table-user">
                                                    <span className="user-avatar found">
                                                        {(item.found_user_name || "F").charAt(0).toUpperCase()}
                                                    </span>
                                                    <strong>{item.found_user_name || "Unknown"}</strong>
                                                </div>
                                            </td>


                                            <td>
                                                <div className="handover-table-user">
                                                    <span className="user-avatar lost">
                                                        {(item.lost_user_name || "L").charAt(0).toUpperCase()}
                                                    </span>
                                                    <strong>{item.lost_user_name || "Unknown"}</strong>
                                                </div>
                                            </td>


                                            <td>
                                                <span className={`handover-table-confirmation ${item.found_confirmed ? "confirmed" : "waiting"}`}>
                                                    {item.found_confirmed
                                                        ? <CheckCircle2 size={15} />
                                                        : <Circle size={15} />
                                                    }
                                                    {item.found_confirmed ? "Confirmed" : "Pending"}
                                                </span>
                                            </td>


                                            <td>
                                                <span className={`handover-table-confirmation ${item.lost_confirmed ? "confirmed" : "waiting"}`}>
                                                    {item.lost_confirmed
                                                        ? <CheckCircle2 size={15} />
                                                        : <Circle size={15} />
                                                    }
                                                    {item.lost_confirmed ? "Confirmed" : "Pending"}
                                                </span>
                                            </td>


                                            <td>
                                                <span className={`handover-table-status ${item.handover_status === "COMPLETED" ? "completed" : "pending"}`}>
                                                    {getStatus(item)}
                                                </span>
                                            </td>


                                            <td>
                                                <button
                                                    className="handover-view-button"
                                                    onClick={() => setSelectedHandover(item)}
                                                    title="View details"
                                                >
                                                    <Eye size={16} />
                                                    View
                                                </button>
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </section>


            {/* DETAILS MODAL */}

            {selectedHandover && (

                <HandoverDetailsModal
                    item={selectedHandover}
                    onClose={() => setSelectedHandover(null)}
                />

            )}

        </div>

    );

};

export default HandoverManagement;
