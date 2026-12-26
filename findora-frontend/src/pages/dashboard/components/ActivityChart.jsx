
import React, { useMemo } from "react";
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
} from "recharts";

const ActivityChart = ({ reports, loading }) => {
    const chartData = useMemo(() => {
        const days = [];

        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);

            const key = date.toLocaleDateString("en-CA");

            days.push({
                key,
                date: date.toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                }),
                reports: 0,
            });
        }

        reports.forEach((report) => {
            if (!report.created_at) return;

            const reportDate = new Date(report.created_at)
                .toLocaleDateString("en-CA");

            const day = days.find((item) => item.key === reportDate);

            if (day) day.reports += 1;
        });

        return days;
    }, [reports]);

    return (
        <div className="dashboard-chart-card">
            <div className="section-heading">
                <div>
                    <h3>Report Activity</h3>
                    <p>Your report submissions over the last 7 days</p>
                </div>

                <span className="chart-period">Last 7 days</span>
            </div>

            {loading ? (
                <div className="chart-loading">Loading activity...</div>
            ) : (
                <div className="activity-chart">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                            data={chartData}
                            margin={{ top: 10, right: 8, left: -22, bottom: 0 }}
                        >
                            <defs>
                                <linearGradient
                                    id="reportGradient"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="0%"
                                        stopColor="#3978ff"
                                        stopOpacity={0.35}
                                    />
                                    <stop
                                        offset="100%"
                                        stopColor="#3978ff"
                                        stopOpacity={0}
                                    />
                                </linearGradient>
                            </defs>

                            <CartesianGrid
                                stroke="rgba(153,178,255,0.09)"
                                strokeDasharray="4 4"
                                vertical={false}
                            />

                            <XAxis
                                dataKey="date"
                                tick={{ fill: "#8191af", fontSize: 10 }}
                                axisLine={false}
                                tickLine={false}
                            />

                            <YAxis
                                allowDecimals={false}
                                tick={{ fill: "#8191af", fontSize: 10 }}
                                axisLine={false}
                                tickLine={false}
                            />

                            <Tooltip
                                contentStyle={{
                                    background: "#14213c",
                                    border: "1px solid rgba(153,178,255,0.2)",
                                    borderRadius: "10px",
                                    color: "#fff",
                                    fontSize: "12px",
                                }}
                                labelStyle={{ color: "#00d5ff" }}
                            />

                            <Area
                                type="monotone"
                                dataKey="reports"
                                name="Reports"
                                stroke="#3978ff"
                                strokeWidth={3}
                                fill="url(#reportGradient)"
                                activeDot={{
                                    r: 5,
                                    fill: "#00d5ff",
                                    stroke: "#fff",
                                }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
};

export default ActivityChart;
