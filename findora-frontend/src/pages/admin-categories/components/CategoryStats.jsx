import React from "react";
import { Layers, CheckCircle2, XCircle } from "lucide-react";

const CategoryStats = ({ categories }) => {
    const total = categories.length;
    const active = categories.filter((item) => item.is_active).length;
    const inactive = total - active;

    const stats = [
        { title: "Total Categories", value: total, icon: Layers, color: "blue" },
        { title: "Active Categories", value: active, icon: CheckCircle2, color: "green" },
        { title: "Inactive Categories", value: inactive, icon: XCircle, color: "orange" },
    ];

    return (
        <div className="category-stats-grid">
            {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                    <div className="category-stat-card" key={stat.title}>
                        <div className={`category-stat-icon ${stat.color}`}>
                            <Icon size={22} />
                        </div>
                        <div>
                            <p>{stat.title}</p>
                            <h3>{stat.value}</h3>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default CategoryStats;