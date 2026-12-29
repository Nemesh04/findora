
import React from "react";
import { Routes, Route } from "react-router-dom";

import LandingPage from "../pages/landing/LandingPage";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

import Dashboard from "../pages/dashboard/Dashboard";

import Reports from "../pages/reports/Reports";
import CreateReport from "../pages/reports/CreateReport";
import ReportDetails from "../pages/reports/ReportDetails";
import EditReport from "../pages/reports/EditReport";

import Matching from "../pages/matching/Matching";
import MatchDetails from "../pages/matching/MatchDetails";

import Chat from "../pages/chat/Chat";
import Notifications from "../pages/notifications/Notifications";
import Profile from "../pages/profile/Profile";

import UserManagement from "../pages/user-management/UserManagement";
import AdminReports from "../pages/admin-reports/AdminReports";
import AdminCategories from "../pages/admin-categories/AdminCategories";

import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";

import DashboardLayout from "../layouts/DashboardLayout";
import HandoverManagement from "../pages/handover-management/HandoverManagement";


function AppRoutes() {
    return (
        <Routes>

            {/* PUBLIC ROUTES */}
            <Route path="/" element={<LandingPage />} />

            {/* GUEST ROUTES */}
            <Route element={<GuestRoute />}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route
                    path="/register"
                    element={<div>Register Page</div>}
                />
            </Route>

            {/* PROTECTED ROUTES */}
            <Route element={<ProtectedRoute />}>
                <Route element={<DashboardLayout />}>

                    {/* DASHBOARD */}
                    <Route
                        path="/dashboard"
                        element={<Dashboard />}
                    />

                    {/* REPORTS */}
                    <Route
                        path="/reports"
                        element={<Reports />}
                    />

                    <Route
                        path="/reports/create"
                        element={<CreateReport />}
                    />

                    <Route
    path="/reports/:id/edit"
    element={<EditReport />}
/>

                    <Route
                        path="/reports/:id"
                        element={<ReportDetails />}
                    />

                    {/* AI MATCHING */}
                    <Route
                        path="/matching"
                        element={<Matching />}
                    />

                    <Route
                        path="/matching/:id"
                        element={<MatchDetails />}
                    />

                    {/* HANDOVER MANAGEMENT */}
                   <Route
    path="/admin/handovers"
    element={<HandoverManagement />}
/>

                    {/* CHAT */}
                    <Route
                        path="/chat"
                        element={<Chat />}
                    />

                    {/* NOTIFICATIONS */}
                    <Route
                        path="/notifications"
                        element={<Notifications />}
                    />

                    {/* PROFILE */}
                    <Route
                        path="/profile"
                        element={<Profile />}
                    />

                    {/* ADMIN MODULES */}
                    <Route
                        path="/users"
                        element={<UserManagement />}
                    />

                    <Route
                        path="/admin-reports"
                        element={<AdminReports />}
                    />

                    <Route
                        path="/admin-categories"
                        element={<AdminCategories />}
                    />

                </Route>
            </Route>

            {/* 404 */}
            <Route
                path="*"
                element={
                    <div
                        style={{
                            padding: "50px",
                            textAlign: "center"
                        }}
                    >
                        <h1>404</h1>
                        <p>Page Not Found</p>
                    </div>
                }
            />

        </Routes>
    );
}

export default AppRoutes;
