
import React from "react";
import { TrendingUp } from "lucide-react";

const DashboardStats = ({ stats, loading }) => {
    return (
        <section className="dashboard-stats-grid">
            {stats.map((item) => {
                const Icon = item.icon;

                return (
                    <div
                        className={`dashboard-stat-card stat-${item.color}`}
                        key={item.title}
                    >
                        <div className="stat-top">
                            <div className="stat-icon">
                                <Icon size={21} />
                            </div>

                            <span className="stat-trend">
                                <TrendingUp size={13} />
                                Live
                            </span>
                        </div>

                        <div className="stat-value">
                            {loading ? (
                                <div className="stat-skeleton" />
                            ) : (
                                item.value
                            )}
                        </div>

                        <h3>{item.title}</h3>
                        <p>{item.subtitle}</p>
                    </div>
                );
            })}
        </section>
    );
};

export default DashboardStats;
