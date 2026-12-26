
import React, { useMemo } from "react";
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from "recharts";

const UserRegistrationChart = ({ users, loading }) => {
    const chartData = useMemo(() => {
        const months = [];

        for (let i = 5; i >= 0; i--) {
            const date = new Date();
            date.setDate(1);
            date.setMonth(date.getMonth() - i);

            months.push({
                key: `${date.getFullYear()}-${date.getMonth()}`,
                month: date.toLocaleString("en-IN", {
                    month: "short"
                }),
                registrations: 0
            });
        }

        users.forEach(user => {
            if (!user.date_joined && !user.created_at) return;

            const date = new Date(
                user.date_joined || user.created_at
            );

            if (Number.isNaN(date.getTime())) return;

            const key = `${date.getFullYear()}-${date.getMonth()}`;
            const month = months.find(item => item.key === key);

            if (month) month.registrations += 1;
        });

        return months;
    }, [users]);

    return (
        <div className="admin-chart-card">
            <div className="admin-card-heading">
                <div>
                    <h3>User Registrations</h3>
                    <p>Registration activity over the last 6 months</p>
                </div>
            </div>

            {loading ? (
                <div className="admin-chart-loading">Loading chart...</div>
            ) : (
                <div className="admin-chart">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient
                                    id="userRegistrationGradient"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="0%"
                                        stopColor="#438BFF"
                                        stopOpacity={0.35}
                                    />
                                    <stop
                                        offset="95%"
                                        stopColor="#438BFF"
                                        stopOpacity={0.02}
                                    />
                                </linearGradient>
                            </defs>

                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                                stroke="#25334b"
                            />

                            <XAxis
                                dataKey="month"
                                stroke="#8998ad"
                                tickLine={false}
                                axisLine={false}
                            />

                            <YAxis
                                allowDecimals={false}
                                stroke="#8998ad"
                                tickLine={false}
                                axisLine={false}
                            />

                            <Tooltip
                                contentStyle={{
                                    background: "#111e33",
                                    border: "1px solid #293b56",
                                    borderRadius: "10px",
                                    color: "#fff"
                                }}
                            />

                            <Area
                                type="monotone"
                                dataKey="registrations"
                                stroke="#438BFF"
                                strokeWidth={3}
                                fill="url(#userRegistrationGradient)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
};

export default UserRegistrationChart;
