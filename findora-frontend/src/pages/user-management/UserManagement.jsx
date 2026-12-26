
import React, { useCallback, useEffect, useState } from "react";
import {
    Users,
    Search,
    RefreshCw,
    SlidersHorizontal,
    UserPlus,
    ChevronLeft,
    ChevronRight
} from "lucide-react";

import toast from "react-hot-toast";
import "./components/UserManagementComponents.css";

import userManagementService from "../../services/userManagementService";

import UserStats from "./components/UserStats";
import UserTable from "./components/UserTable";
import UserModal from "./components/UserModal";

import "./UserManagement.css";

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [role, setRole] = useState("");
    const [status, setStatus] = useState("");

    const [page, setPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [nextPage, setNextPage] = useState(false);
    const [previousPage, setPreviousPage] = useState(false);

    const [selectedUser, setSelectedUser] = useState(null);
    const [modalMode, setModalMode] = useState(null);

    const fetchUsers = useCallback(async () => {
        setLoading(true);

        try {
            const params = {
                page,
                ...(search.trim() && { search: search.trim() }),
                ...(role && { role }),
                ...(status && { status })
            };

            const response = await userManagementService.getUsers(params);

            // Supports both paginated and unpaginated DRF responses.
            const list = Array.isArray(response)
                ? response
                : response.results || response.data?.results || response.data || [];

            setUsers(Array.isArray(list) ? list : []);

            setTotalCount(
                response.count ?? response.data?.count ?? list.length
            );

            setNextPage(Boolean(response.next ?? response.data?.next));
            setPreviousPage(Boolean(response.previous ?? response.data?.previous));

        } catch (error) {
            console.error("Users fetch error:", error);
            setUsers([]);
            toast.error(
                error.response?.data?.detail ||
                "Unable to load users."
            );
        } finally {
            setLoading(false);
        }
    }, [page, search, role, status]);

    const fetchStats = async () => {
        try {
            const response = await userManagementService.getStats();
            setStats(response.data || {});
        } catch (error) {
            console.error("User stats error:", error);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    useEffect(() => {
        fetchStats();
    }, []);

    const refreshData = () => {
        fetchUsers();
        fetchStats();
    };

    const openModal = (user, mode) => {
        setSelectedUser(user);
        setModalMode(mode);
    };

    const closeModal = () => {
        setSelectedUser(null);
        setModalMode(null);
    };

    const handleUpdate = async (id, formData) => {
        try {
            await userManagementService.updateUser(id, formData);

            toast.success("User updated successfully.");
            closeModal();
            refreshData();
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                "Unable to update user."
            );
        }
    };

    const handleStatus = async (user) => {
        const nextStatus = !user.is_active;

        const confirmed = window.confirm(
            `Are you sure you want to ${nextStatus ? "activate" : "deactivate"} this user?`
        );

        if (!confirmed) return;

        try {
            await userManagementService.updateStatus(
                user.id,
                nextStatus
            );

            toast.success(
                nextStatus
                    ? "User activated successfully."
                    : "User deactivated successfully."
            );

            refreshData();
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                error.response?.data?.message ||
                "Unable to update user status."
            );
        }
    };

    const handleRole = async (user, newRole) => {
        if (newRole === user.role) return;

        const confirmed = window.confirm(
            `Change ${user.email}'s role to ${newRole}?`
        );

        if (!confirmed) {
            fetchUsers();
            return;
        }

        try {
            await userManagementService.updateRole(
                user.id,
                newRole
            );

            toast.success("User role updated successfully.");
            refreshData();
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                error.response?.data?.message ||
                "Unable to update user role."
            );
            fetchUsers();
        }
    };

    const handleDelete = async (user) => {
        const confirmed = window.confirm(
            `Permanently delete ${user.email}? This action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            await userManagementService.deleteUser(user.id);

            toast.success("User deleted successfully.");
            refreshData();
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                error.response?.data?.message ||
                "Unable to delete user."
            );
        }
    };

    const handleSearch = (value) => {
        setSearch(value);
        setPage(1);
    };

    const handleRoleFilter = (value) => {
        setRole(value);
        setPage(1);
    };

    const handleStatusFilter = (value) => {
        setStatus(value);
        setPage(1);
    };

    return (
        <div className="user-management-page">

            {/* PAGE HEADER */}

            <div className="um-page-header">
                <div>
                    <div className="um-breadcrumb">
                        Dashboard <span>/</span> User Management
                    </div>

                    <h1>User Management</h1>

                    <p>
                        Manage platform accounts, permissions and user activity.
                    </p>
                </div>

                <button
                    className="um-refresh-btn"
                    onClick={refreshData}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {/* STATISTICS */}

            <UserStats
                stats={stats}
                loading={!Object.keys(stats).length}
            />

            {/* USER SECTION */}

            <section className="um-main-card">

                <div className="um-section-header">
                    <div>
                        <h2>
                            <Users size={21} />
                            All Users
                        </h2>

                        <p>
                            Manage and monitor registered platform users.
                        </p>
                    </div>

                    <span className="um-total-badge">
                        {totalCount} Users
                    </span>
                </div>

                {/* FILTERS */}

                <div className="um-toolbar">

                    <div className="um-search-box">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search by name, email or phone..."
                            value={search}
                            onChange={e => handleSearch(e.target.value)}
                        />
                    </div>

                    <div className="um-filter-control">
                        <SlidersHorizontal size={17} />

                        <select
                            value={role}
                            onChange={e => handleRoleFilter(e.target.value)}
                        >
                            <option value="">All Roles</option>
                            <option value="USER">User</option>
                            <option value="MODERATOR">Moderator</option>
                            <option value="ADMIN">Admin</option>
                        </select>
                    </div>

                    <div className="um-filter-control">
                        <select
                            value={status}
                            onChange={e => handleStatusFilter(e.target.value)}
                        >
                            <option value="">All Status</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>

                    <button
                        className="um-reset-btn"
                        onClick={() => {
                            setSearch("");
                            setRole("");
                            setStatus("");
                            setPage(1);
                        }}
                    >
                        Reset
                    </button>
                </div>

                {/* TABLE */}

                <UserTable
                    users={users}
                    loading={loading}
                    onView={user => openModal(user, "view")}
                    onEdit={user => openModal(user, "edit")}
                    onDelete={handleDelete}
                    onStatus={handleStatus}
                    onRole={handleRole}
                />

                {/* PAGINATION */}

                <div className="um-pagination">
                    <span>
                        Showing {users.length} of {totalCount} users
                    </span>

                    <div>
                        <button
                            disabled={!previousPage || loading}
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                        >
                            <ChevronLeft size={17} />
                            Previous
                        </button>

                        <span>Page {page}</span>

                        <button
                            disabled={!nextPage || loading}
                            onClick={() => setPage(p => p + 1)}
                        >
                            Next
                            <ChevronRight size={17} />
                        </button>
                    </div>
                </div>

            </section>

            {/* USER MODAL */}

            {modalMode && (
                <UserModal
                    user={selectedUser}
                    mode={modalMode}
                    onClose={closeModal}
                    onSave={handleUpdate}
                />
            )}

        </div>
    );
};

export default UserManagement;
