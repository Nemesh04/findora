
import React, { useEffect, useState } from "react";
import { X, UserRound, Mail, Phone } from "lucide-react";

const UserModal = ({ user, mode, onClose, onSave }) => {
    const [form, setForm] = useState({
        first_name: "",
        last_name: "",
        phone: ""
    });

    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (user) {
            setForm({
                first_name: user.first_name || "",
                last_name: user.last_name || "",
                phone: user.phone || ""
            });
        }
    }, [user]);

    if (!user) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);

        try {
            await onSave(user.id, form);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="um-modal-overlay" onMouseDown={onClose}>
            <div
                className="um-modal"
                onMouseDown={(e) => e.stopPropagation()}
            >
                <div className="um-modal-header">
                    <div>
                        <span className="um-modal-kicker">
                            USER MANAGEMENT
                        </span>
                        <h2>
                            {mode === "edit" ? "Edit User" : "User Details"}
                        </h2>
                    </div>

                    <button onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                {mode === "edit" ? (
                    <form onSubmit={handleSubmit}>
                        <div className="um-form-grid">
                            <label>
                                First Name
                                <input
                                    value={form.first_name}
                                    onChange={e => setForm({
                                        ...form,
                                        first_name: e.target.value
                                    })}
                                    maxLength={150}
                                />
                            </label>

                            <label>
                                Last Name
                                <input
                                    value={form.last_name}
                                    onChange={e => setForm({
                                        ...form,
                                        last_name: e.target.value
                                    })}
                                    maxLength={150}
                                />
                            </label>

                            <label className="full">
                                Phone Number
                                <input
                                    value={form.phone}
                                    onChange={e => setForm({
                                        ...form,
                                        phone: e.target.value
                                    })}
                                    maxLength={15}
                                />
                            </label>
                        </div>

                        <div className="um-modal-footer">
                            <button
                                type="button"
                                className="um-btn-secondary"
                                onClick={onClose}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="um-btn-primary"
                                disabled={saving}
                            >
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                ) : (
                    <>
                        <div className="um-detail-profile">
                            <div className="um-detail-avatar">
                                <UserRound size={30} />
                            </div>

                            <h3>
                                {`${user.first_name || ""} ${user.last_name || ""}`.trim() || "Unnamed User"}
                            </h3>

                            <span>Account #{user.id}</span>
                        </div>

                        <div className="um-detail-list">
                            <div>
                                <Mail size={18} />
                                <section>
                                    <small>Email Address</small>
                                    <strong>{user.email}</strong>
                                </section>
                            </div>

                            <div>
                                <Phone size={18} />
                                <section>
                                    <small>Phone Number</small>
                                    <strong>{user.phone || "Not provided"}</strong>
                                </section>
                            </div>

                            <div>
                                <UserRound size={18} />
                                <section>
                                    <small>Role / Status</small>
                                    <strong>
                                        {user.role} · {user.is_active ? "Active" : "Inactive"}
                                    </strong>
                                </section>
                            </div>
                        </div>

                        <div className="um-modal-footer">
                            <button
                                className="um-btn-primary"
                                onClick={onClose}
                            >
                                Close
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default UserModal;
