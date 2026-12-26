import React, { useEffect, useState } from "react";
import { User, Lock, Settings } from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";
import authService from "../../services/authService";

import ProfileHeader from "./components/ProfileHeader";
import ProfileOverview from "./components/ProfileOverview";
import EditProfile from "./components/EditProfile";
import ChangePassword from "./components/ChangePassword";
import AccountSettings from "./components/AccountSettings";

import "./Profile.css";

// Convert relative Django media URL into absolute URL
export const getProfileImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("http://") || image.startsWith("https://")) {
        return image;
    }

    const apiURL = process.env.REACT_APP_API_BASE_URL || "";
    const backendURL = apiURL.replace(/\/api\/v1\/?$/, "");

    return `${backendURL}${image.startsWith("/") ? "" : "/"}${image}`;
};

const Profile = () => {
    const { user, updateUser, logout } = useAuth();

    const [activeTab, setActiveTab] = useState("overview");
    const [profile, setProfile] = useState(user || {});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Fetch latest profile
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await authService.getProfile();

                setProfile(data);
                updateUser(data);
            } catch (error) {
                toast.error(
                    error.response?.data?.message ||
                    "Unable to load profile."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [updateUser]);

    // Update profile
    const handleUpdateProfile = async (formData) => {
        try {
            setSaving(true);

            const updatedProfile = await authService.updateProfile(formData);

            setProfile(updatedProfile);
            updateUser(updatedProfile);

            toast.success("Profile updated successfully!");
            setActiveTab("overview");

        } catch (error) {
            const errors = error.response?.data?.errors;

            const firstError = errors
                ? Object.values(errors).flat()[0]
                : null;

            toast.error(
                firstError ||
                error.response?.data?.message ||
                "Profile update failed."
            );
        } finally {
            setSaving(false);
        }
    };

    // Change password
    const handleChangePassword = async (passwordData) => {
        try {
            setSaving(true);

            const response = await authService.changePassword(passwordData);

            toast.success(
                response.message || "Password changed successfully."
            );

            setActiveTab("overview");

        } catch (error) {
            const errors = error.response?.data?.errors;

            const firstError = errors
                ? Object.values(errors).flat()[0]
                : null;

            toast.error(
                firstError ||
                error.response?.data?.message ||
                "Password change failed."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="profile-loading">
                <div className="profile-loader" />
                <p>Loading your profile...</p>
            </div>
        );
    }

    const tabs = [
        { id: "overview", label: "Overview", icon: User },
        { id: "edit", label: "Edit Profile", icon: Settings },
        { id: "password", label: "Security", icon: Lock },
    ];

    return (
        <div className="profile-page">

            <ProfileHeader profile={profile} />

            <div className="profile-layout">

                <aside className="profile-sidebar">

                    <div className="profile-sidebar-user">

                        <div className="profile-avatar">
                            {profile.profile_image ? (
                                <img
                                    src={getProfileImageUrl(profile.profile_image)}
                                    alt="Profile"
                                    onError={(e) => {
                                        e.currentTarget.style.display = "none";
                                    }}
                                />
                            ) : (
                                <span>
                                    {(profile.first_name?.[0] || "U").toUpperCase()}
                                </span>
                            )}
                        </div>

                        <h3>
                            {profile.first_name} {profile.last_name}
                        </h3>

                        <p>{profile.email}</p>

                    </div>

                    <nav className="profile-tabs">

                        {tabs.map(({ id, label, icon: Icon }) => (
                            <button
                                key={id}
                                type="button"
                                className={activeTab === id ? "active" : ""}
                                onClick={() => setActiveTab(id)}
                            >
                                <Icon size={18} />
                                {label}
                            </button>
                        ))}

                    </nav>

                    <AccountSettings onLogout={logout} />

                </aside>

                <main className="profile-main">

                    {activeTab === "overview" && (
                        <ProfileOverview
                            profile={profile}
                            onEdit={() => setActiveTab("edit")}
                            onSecurity={() => setActiveTab("password")}
                        />
                    )}

                    {activeTab === "edit" && (
                        <EditProfile
                            profile={profile}
                            onSave={handleUpdateProfile}
                            saving={saving}
                            onCancel={() => setActiveTab("overview")}
                        />
                    )}

                    {activeTab === "password" && (
                        <ChangePassword
                            onSave={handleChangePassword}
                            saving={saving}
                        />
                    )}

                </main>

            </div>

        </div>
    );
};

export default Profile;
