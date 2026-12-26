
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

import {
    LayoutDashboard,
    FileText,
    Sparkles,
    MessageCircle,
    Bell,
    User,
    Users,
    ShieldCheck,
    Tags,
    Handshake,
    LogOut,
    X
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationContext";

import "./DashboardSidebar.css";

const DashboardSidebar = ({ sidebarOpen, closeSidebar }) => {

    const { user, logout } = useAuth();
    const { unreadCount: notificationCount } = useNotifications();

    const navigate = useNavigate();

    const isAdmin = user?.role?.toUpperCase() === "ADMIN";

    // NAVIGATION ITEMS
 
const navItems = [
    {
        label: "Overview",
        icon: LayoutDashboard,
        path: "/dashboard",
        end: true
    },
    {
        label: "My Reports",
        icon: FileText,
        path: "/reports"
    },
    {
        label: "AI Matches",
        icon: Sparkles,
        path: "/matching"
    },

    // USER ONLY
    ...(!isAdmin
        ? [
            {
                label: "Conversations",
                icon: MessageCircle,
                path: "/chat"
            }
        ]
        : []),

    {
        label: "Notifications",
        icon: Bell,
        path: "/notifications"
    },
    {
        label: "Profile",
        icon: User,
        path: "/profile"
    },

    // ADMIN ONLY MODULES
    ...(isAdmin
        ? [
            {
                label: "Handover Management",
                icon: Handshake,
                path: "/admin/handovers"
            },
            {
                label: "User Management",
                icon: Users,
                path: "/users"
            },
            {
                label: "Report Management",
                icon: ShieldCheck,
                path: "/admin-reports"
            },
            {
                label: "Category Management",
                icon: Tags,
                path: "/admin-categories"
            }
        ]
        : [])
];


    // LOGOUT
    const handleLogout = async () => {

        try {

            await logout();

            toast.success("Logged out successfully");

            navigate("/login", {
                replace: true
            });

        } catch (error) {

            console.error("Logout Error:", error);

            toast.error("Unable to logout");

        }

    };

    return (

        <aside
            className={`dashboard-sidebar ${
                sidebarOpen ? "sidebar-open" : ""
            }`}
        >

            {/* BRAND */}
            <div className="sidebar-brand">

                <div className="brand-icon">
                    F
                </div>

                <span>
                    findora<span className="brand-dot">.</span>
                </span>

                <button
                    className="mobile-close"
                    onClick={closeSidebar}
                    aria-label="Close menu"
                >
                    <X size={20} />
                </button>

            </div>

            {/* SECTION LABEL */}
            <div className="sidebar-label">
                WORKSPACE
            </div>

            {/* NAVIGATION */}
            <nav className="sidebar-nav">

                {navItems.map(item => {

                    const Icon = item.icon;

                    return (

                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.end}
                            className={({ isActive }) =>
                                `sidebar-link ${
                                    isActive ? "active" : ""
                                }`
                            }
                            onClick={closeSidebar}
                        >

                            <Icon size={19} />

                            <span>
                                {item.label}
                            </span>

                            {item.label === "Notifications" &&
                                notificationCount > 0 && (

                                    <span className="sidebar-count">
                                        {notificationCount > 99
                                            ? "99+"
                                            : notificationCount}
                                    </span>

                                )}

                        </NavLink>

                    );

                })}

            </nav>

            {/* BOTTOM SECTION */}
            <div className="sidebar-bottom">

                {/* USER INFORMATION */}
                <div className="sidebar-user">

                    <div className="user-avatar">

                        {user?.first_name
                            ?.charAt(0)
                            ?.toUpperCase() || "U"}

                    </div>

                    <div className="sidebar-user-info">

                        <strong>
                            {user?.first_name ||
                                user?.email ||
                                "User"}
                        </strong>

                        <span>
                            {user?.role || "Member"}
                        </span>

                    </div>

                </div>

                {/* LOGOUT */}
                <button
                    className="sidebar-logout"
                    onClick={handleLogout}
                >

                    <LogOut size={18} />

                    <span>
                        Logout
                    </span>

                </button>

            </div>

        </aside>

    );

};

export default DashboardSidebar;
