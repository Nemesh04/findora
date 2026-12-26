
import React from "react";
import {
    Users,
    UserCheck,
    UserX,
    ShieldCheck
} from "lucide-react";

const UserStats = ({ stats, loading }) => {
    const cards = [
        {
            title: "Total Users",
            value: stats.total_users || 0,
            icon: Users,
            color: "blue",
            description: "All registered accounts"
        },
        {
            title: "Active Users",
            value: stats.active_users || 0,
            icon: UserCheck,
            color: "green",
            description: "Currently active accounts"
        },
        {
            title: "Inactive Users",
            value: stats.inactive_users || 0,
            icon: UserX,
            color: "orange",
            description: "Deactivated accounts"
        },
        {
            title: "Administrators",
            value: stats.admins || 0,
            icon: ShieldCheck,
            color: "purple",
            description: "Platform administrators"
        }
    ];

    return (
        <div className="um-stats-grid">
            {cards.map((card) => {
                const Icon = card.icon;

                return (
                    <div className="um-stat-card" key={card.title}>
                        <div className={`um-stat-icon ${card.color}`}>
                            <Icon size={22} />
                        </div>

                        <div className="um-stat-content">
                            <p>{card.title}</p>

                            <h2>
                                {loading ? "—" : card.value}
                            </h2>

                            <span>{card.description}</span>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default UserStats;
