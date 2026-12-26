
import React from "react";
import {
    Edit3,
    ShieldCheck,
    CalendarDays,
    Mail,
    Phone,
    User,
    Lock
} from "lucide-react";

import { getProfileImageUrl } from "../Profile";
import "./ProfileOverview.css";

const ProfileOverview = ({ profile, onEdit, onSecurity }) => {

    const fullName = `${profile.first_name || ""} ${profile.last_name || ""}`.trim();

    const imageUrl = getProfileImageUrl(profile.profile_image);

    return (
        <div className="profile-overview">

            <div className="profile-section-heading">
                <div>
                    <h2>Personal Information</h2>
                    <p>Your account information and personal details.</p>
                </div>

                <button className="profile-primary-btn" onClick={onEdit}>
                    <Edit3 size={16} />
                    Edit Profile
                </button>
            </div>

            <div className="profile-overview-card">

                <div className="profile-large-avatar">

                    {imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={fullName || "Profile"}
                            onError={(e) => {
                                e.currentTarget.style.display = "none";
                            }}
                        />
                    ) : (
                        <span>
                            {profile.first_name?.[0]?.toUpperCase() || "U"}
                        </span>
                    )}

                </div>

                <div className="profile-overview-name">
                    <h2>{fullName || "User"}</h2>

                    <p>{profile.role || "USER"}</p>

                    <span className="profile-verified">
                        <ShieldCheck size={15} />
                        {profile.is_verified
                            ? "Verified member"
                            : "Account member"}
                    </span>
                </div>

            </div>

            <div className="profile-information-grid">

                <div className="profile-info-card">
                    <Mail />
                    <div>
                        <span>Email Address</span>
                        <strong>{profile.email || "Not available"}</strong>
                    </div>
                </div>

                <div className="profile-info-card">
                    <Phone />
                    <div>
                        <span>Phone Number</span>
                        <strong>{profile.phone || "Not added"}</strong>
                    </div>
                </div>

                <div className="profile-info-card">
                    <User />
                    <div>
                        <span>First Name</span>
                        <strong>{profile.first_name || "Not added"}</strong>
                    </div>
                </div>

                <div className="profile-info-card">
                    <User />
                    <div>
                        <span>Last Name</span>
                        <strong>{profile.last_name || "Not added"}</strong>
                    </div>
                </div>

                <div className="profile-info-card">
                    <CalendarDays />
                    <div>
                        <span>Member Since</span>
                        <strong>
                            {profile.date_joined
                                ? new Date(profile.date_joined).toLocaleDateString()
                                : "Not available"}
                        </strong>
                    </div>
                </div>

                <div className="profile-info-card">
                    <ShieldCheck />
                    <div>
                        <span>Account Status</span>
                        <strong>
                            {profile.is_verified ? "Verified" : "Active"}
                        </strong>
                    </div>
                </div>

            </div>

            <div className="profile-security-card">

                <div>
                    <div className="profile-security-icon">
                        <Lock />
                    </div>

                    <div>
                        <h3>Account Security</h3>
                        <p>Keep your account secure with a strong password.</p>
                    </div>
                </div>

                <button onClick={onSecurity}>
                    Change Password
                </button>

            </div>

        </div>
    );
};

export default ProfileOverview;
