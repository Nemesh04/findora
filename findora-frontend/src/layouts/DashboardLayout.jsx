
import React, { useState } from "react";
import { Outlet } from "react-router-dom";

import DashboardSidebar from "../components/dashboard/DashboardSidebar";
import DashboardMobileHeader from "../components/dashboard/DashboardMobileHeader";

import "./DashboardLayout.css";

const DashboardLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="findora-dashboard">

            {sidebarOpen && (
                <div
                    className="dashboard-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <DashboardSidebar
                sidebarOpen={sidebarOpen}
                closeSidebar={() => setSidebarOpen(false)}
            />

            <main className="dashboard-main">

                <DashboardMobileHeader
                    openSidebar={() => setSidebarOpen(true)}
                />

                <div className="dashboard-content">
                    <Outlet />
                </div>

            </main>
        </div>
    );
};

export default DashboardLayout;
