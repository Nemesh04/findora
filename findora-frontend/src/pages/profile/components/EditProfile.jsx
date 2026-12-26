import React, { useEffect, useState } from "react";
import { Camera, Save, X } from "lucide-react";
import "./EditProfile.css";

const EditProfile = ({ profile, onSave, saving, onCancel }) => {
    const [form, setForm] = useState({
        first_name: profile.first_name || "",
        last_name: profile.last_name || "",
        phone: profile.phone || "",
    });

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(profile.profile_image || "");

    useEffect(() => {
        return () => {
            if (preview?.startsWith("blob:")) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    const handleChange = (event) => {
        setForm({
            ...form,
            [event.target.name]: event.target.value,
        });
    };

    const handleImage = (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            return;
        }

        setImage(file);
        setPreview(URL.createObjectURL(file));
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        const data = new FormData();
        data.append("first_name", form.first_name.trim());
        data.append("last_name", form.last_name.trim());
        data.append("phone", form.phone.trim());

        if (image) {
            data.append("profile_image", image);
        }

        onSave(data);
    };

    return (
        <div className="profile-form-card">
            <div className="profile-form-heading">
                <div>
                    <h2>Edit Your Profile</h2>
                    <p>Update your personal information.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="edit-profile-avatar">
                    <div className="edit-avatar-preview">
                        {preview ? (
                            <img src={preview} alt="Profile preview" />
                        ) : (
                            <span>{form.first_name?.[0]?.toUpperCase() || "U"}</span>
                        )}
                    </div>

                    <label className="edit-avatar-upload">
                        <Camera size={16} />
                        Change Photo
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImage}
                        />
                    </label>

                    <small>Image up to 5 MB</small>
                </div>

                <div className="profile-form-grid">
                    <label>
                        First Name
                        <input
                            name="first_name"
                            value={form.first_name}
                            onChange={handleChange}
                            required
                            maxLength={150}
                            placeholder="Enter first name"
                        />
                    </label>

                    <label>
                        Last Name
                        <input
                            name="last_name"
                            value={form.last_name}
                            onChange={handleChange}
                            required
                            maxLength={150}
                            placeholder="Enter last name"
                        />
                    </label>

                    <label>
                        Email Address
                        <input value={profile.email || ""} disabled />
                        <small>Email address cannot be changed here.</small>
                    </label>

                    <label>
                        Phone Number
                        <input
                            name="phone"
                            value={form.phone}
                            onChange={handleChange}
                            maxLength={20}
                            placeholder="Enter phone number"
                        />
                    </label>
                </div>

                <div className="profile-form-actions">
                    <button
                        type="button"
                        className="profile-cancel-btn"
                        onClick={onCancel}
                        disabled={saving}
                    >
                        <X size={16} /> Cancel
                    </button>

                    <button
                        type="submit"
                        className="profile-save-btn"
                        disabled={saving}
                    >
                        <Save size={16} />
                        {saving ? "Saving..." : "Save Changes"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditProfile;