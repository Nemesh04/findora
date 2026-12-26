import React from "react";
import { LogOut } from "lucide-react";
import "./AccountSettings.css";

const AccountSettings = ({ onLogout }) => {
    return (
        <div className="profile-account-settings">
            <div className="profile-account-label">ACCOUNT</div>

            <button
                type="button"
                className="profile-logout-btn"
                onClick={onLogout}
            >
                <LogOut size={18} />
                Sign Out
            </button>
        </div>
    );
};

export default AccountSettings;