
import React from "react";
import { Menu } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const DashboardMobileHeader = ({ openSidebar }) => {
    const { user } = useAuth();

    return (
        <div className="dashboard-mobile-top">
            <button onClick={openSidebar} aria-label="Open menu">
                <Menu size={23} />
            </button>

            <strong>
                findora<span className="brand-dot">.</span>
            </strong>

            <span className="mobile-avatar">
                {user?.first_name?.charAt(0)?.toUpperCase() || "U"}
            </span>
        </div>
    );
};

export default DashboardMobileHeader;
