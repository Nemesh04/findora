import React from "react";
import { useAuth } from "../../context/AuthContext";

import UserDashboard from "./UserDashboard";
import AdminDashboard from "./admin/AdminDashboard";

const Dashboard = () => {
    const { user } = useAuth();

    if (user?.role?.toUpperCase() === "ADMIN") {
        return <AdminDashboard />;
    }

    return <UserDashboard />;
};

export default Dashboard;