import React from "react";
import { UserRound } from "lucide-react";
import "./ProfileHeader.css";

const ProfileHeader = ({ profile }) => {
    return (
        <div className="profile-header">
            <div>
                <span className="profile-eyebrow">
                    <UserRound size={15} /> MY ACCOUNT
                </span>
                <h1>Profile & Settings</h1>
                <p>Manage your personal information and account security.</p>
            </div>

            <div className="profile-header-badge">
                <span />
                {profile.is_verified ? "Verified Account" : "Active Account"}
            </div>
        </div>
    );
};

export default ProfileHeader;