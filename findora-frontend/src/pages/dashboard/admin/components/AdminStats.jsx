
import React from "react";
import "./AdminDashboardComponents.css";

const AdminStats = ({ stats, loading }) => {
    return (
        <div className="admin-stats-grid">
            {stats.map((item, index) => {
                const Icon = item.icon;

                return (
                    <div
                        className={`admin-stat-card ${item.color}`}
                        key={item.title}
                        style={{ animationDelay: `${index * 0.07}s` }}
                    >
                        <div className="admin-stat-top">
                            <div className="admin-stat-icon">
                                <Icon size={21} />
                            </div>
                        </div>

                        <div className="admin-stat-value">
                            {loading ? (
                                <span className="admin-skeleton" />
                            ) : (
                                Number(item.value).toLocaleString()
                            )}
                        </div>

                        <h3>{item.title}</h3>
                        <p>{item.subtitle}</p>
                    </div>
                );
            })}
        </div>
    );
};

export default AdminStats;
