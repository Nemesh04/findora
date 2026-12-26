import React, { useState } from "react";
import { LockKeyhole, Eye, EyeOff, ShieldCheck } from "lucide-react";
import "./ChangePassword.css";

const ChangePassword = ({ onSave, saving }) => {
    const [form, setForm] = useState({
        old_password: "",
        new_password: "",
        confirm_password: "",
    });

    const [visible, setVisible] = useState({});

    const toggleVisibility = (field) => {
        setVisible((previous) => ({
            ...previous,
            [field]: !previous[field],
        }));
    };

    const handleChange = (event) => {
        setForm({
            ...form,
            [event.target.name]: event.target.value,
        });
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        if (form.new_password !== form.confirm_password) {
            return;
        }

        if (form.new_password === form.old_password) {
            return;
        }

        onSave(form);
    };

    const fields = [
        { name: "old_password", label: "Current Password" },
        { name: "new_password", label: "New Password" },
        { name: "confirm_password", label: "Confirm New Password" },
    ];

    return (
        <div className="password-settings">
            <div className="password-heading">
                <div className="password-heading-icon">
                    <LockKeyhole />
                </div>
                <div>
                    <h2>Change Password</h2>
                    <p>Update your password to keep your account secure.</p>
                </div>
            </div>

            <div className="password-security-note">
                <ShieldCheck size={20} />
                <p>Choose a strong password that you don't use on other websites.</p>
            </div>

            <form className="password-form" onSubmit={handleSubmit}>
                {fields.map((field) => (
                    <label key={field.name}>
                        {field.label}

                        <div className="password-input-wrap">
                            <input
                                type={visible[field.name] ? "text" : "password"}
                                name={field.name}
                                value={form[field.name]}
                                onChange={handleChange}
                                required
                                autoComplete="new-password"
                                placeholder={`Enter ${field.label.toLowerCase()}`}
                            />

                            <button
                                type="button"
                                onClick={() => toggleVisibility(field.name)}
                                aria-label="Toggle password visibility"
                            >
                                {visible[field.name]
                                    ? <EyeOff size={17} />
                                    : <Eye size={17} />}
                            </button>
                        </div>
                    </label>
                ))}

                {form.new_password &&
                    form.confirm_password &&
                    form.new_password !== form.confirm_password && (
                        <p className="password-error">
                            New passwords do not match.
                        </p>
                    )}

                <button
                    type="submit"
                    className="password-submit-btn"
                    disabled={
                        saving ||
                        !form.old_password ||
                        !form.new_password ||
                        !form.confirm_password ||
                        form.new_password !== form.confirm_password
                    }
                >
                    <LockKeyhole size={17} />
                    {saving ? "Updating..." : "Update Password"}
                </button>
            </form>
        </div>
    );
};

export default ChangePassword;