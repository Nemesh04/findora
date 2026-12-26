
import React from "react";
import {
    Eye,
    Pencil,
    Trash2,
    ShieldCheck,
    UserRound,
    MoreHorizontal
} from "lucide-react";

const UserTable = ({
    users,
    loading,
    onView,
    onEdit,
    onDelete,
    onStatus,
    onRole
}) => {
    const currentUser = JSON.parse(
        localStorage.getItem("user") || "{}"
    );

    const getInitials = (user) => {
        const name = `${user.first_name || ""} ${user.last_name || ""}`.trim();

        return name
            ? name.split(" ").map(part => part[0]).join("").slice(0, 2).toUpperCase()
            : user.email?.[0]?.toUpperCase() || "U";
    };

    if (loading) {
        return (
            <div className="um-table-state">
                <div className="um-loader" />
                <p>Loading users...</p>
            </div>
        );
    }

    if (!users.length) {
        return (
            <div className="um-table-state">
                <UsersEmptyIcon />
                <h3>No users found</h3>
                <p>Try changing your search or filters.</p>
            </div>
        );
    }

    return (
        <div className="um-table-scroll">
            <table className="um-table">
                <thead>
                    <tr>
                        <th>User</th>
                        <th>Contact</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Joined</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {users.map(user => {
                        const isSelf = user.id === currentUser.id;

                        return (
                            <tr key={user.id}>
                                <td>
                                    <div className="um-user-cell">
                                        <div className="um-avatar">
                                            {getInitials(user)}
                                        </div>

                                        <div>
                                            <strong>
                                                {`${user.first_name || ""} ${user.last_name || ""}`.trim() || "Unnamed User"}
                                            </strong>
                                            <span>#{user.id}</span>
                                        </div>
                                    </div>
                                </td>

                                <td>
                                    <div className="um-contact">
                                        <span>{user.email}</span>
                                        <small>{user.phone || "No phone"}</small>
                                    </div>
                                </td>

                                <td>
                                    <select
                                        className="um-role-select"
                                        value={user.role}
                                        disabled={user.is_superuser || isSelf}
                                        onChange={(e) => onRole(user, e.target.value)}
                                    >
                                        <option value="USER">User</option>
                                        <option value="MODERATOR">Moderator</option>
                                        <option value="ADMIN">Admin</option>
                                    </select>
                                </td>

                                <td>
                                    <span className={`um-status ${user.is_active ? "active" : "inactive"}`}>
                                        <span />
                                        {user.is_active ? "Active" : "Inactive"}
                                    </span>
                                </td>

                                <td>
                                    {user.date_joined
                                        ? new Date(user.date_joined).toLocaleDateString()
                                        : "—"}
                                </td>

                                <td>
                                    <div className="um-actions">
                                        <button
                                            title="View"
                                            onClick={() => onView(user)}
                                        >
                                            <Eye size={17} />
                                        </button>

                                        <button
                                            title="Edit"
                                            onClick={() => onEdit(user)}
                                            disabled={user.is_superuser}
                                        >
                                            <Pencil size={17} />
                                        </button>

                                        <button
                                            title={user.is_active ? "Deactivate" : "Activate"}
                                            onClick={() => onStatus(user)}
                                            disabled={isSelf || user.is_superuser}
                                        >
                                            <ShieldCheck size={17} />
                                        </button>

                                        <button
                                            className="delete"
                                            title="Delete"
                                            onClick={() => onDelete(user)}
                                            disabled={isSelf || user.is_superuser}
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

const UsersEmptyIcon = () => (
    <UserRound size={38} />
);

export default UserTable;
