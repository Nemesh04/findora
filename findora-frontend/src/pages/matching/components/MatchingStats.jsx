
import React from "react";
import {
    Target,
    Clock3,
    CheckCircle2,
    XCircle
} from "lucide-react";

const MatchingStats = ({ stats, loading }) => {
    const items = [
        {
            title: "Total Matches",
            value: stats.total,
            icon: Target,
            color: "blue"
        },
        {
            title: "Pending Review",
            value: stats.pending,
            icon: Clock3,
            color: "orange"
        },
        {
            title: "Accepted",
            value: stats.accepted,
            icon: CheckCircle2,
            color: "green"
        },
        {
            title: "Rejected",
            value: stats.rejected,
            icon: XCircle,
            color: "red"
        }
    ];

    return (
        <div className="matching-stats-grid">
            {items.map(item => {
                const Icon = item.icon;

                return (
                    <div className="matching-stat-card" key={item.title}>
                        <div className={`matching-stat-icon ${item.color}`}>
                            <Icon size={21} />
                        </div>

                        <div>
                            <p>{item.title}</p>
                            <h2>{loading ? "—" : item.value}</h2>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default MatchingStats;
