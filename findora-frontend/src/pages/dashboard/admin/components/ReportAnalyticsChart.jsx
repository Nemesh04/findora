
import React from "react";
import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend
} from "recharts";

const COLORS = ["#438BFF", "#16C7B5", "#F5A742", "#A78BFA"];

const ReportAnalyticsChart = ({
    lost,
    found,
    approved,
    pending,
    loading
}) => {
    const data = [
        { name: "Lost Reports", value: lost },
        { name: "Found Reports", value: found },
        { name: "Approved", value: approved },
        { name: "Pending", value: pending }
    ];

    return (
        <div className="admin-chart-card">
            <div className="admin-card-heading">
                <div>
                    <h3>Report Analytics</h3>
                    <p>Distribution of platform reports</p>
                </div>
            </div>

            {loading ? (
                <div className="admin-chart-loading">Loading chart...</div>
            ) : data.every(item => item.value === 0) ? (
                <div className="admin-empty-chart">
                    No report data available yet.
                </div>
            ) : (
                <div className="admin-pie-chart">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="45%"
                                innerRadius={62}
                                outerRadius={100}
                                paddingAngle={4}
                            >
                                {data.map((item, index) => (
                                    <Cell
                                        key={item.name}
                                        fill={COLORS[index]}
                                    />
                                ))}
                            </Pie>

                            <Tooltip
                                contentStyle={{
                                    background: "#111e33",
                                    border: "1px solid #293b56",
                                    borderRadius: "10px",
                                    color: "#fff"
                                }}
                            />

                            <Legend
                                verticalAlign="bottom"
                                iconType="circle"
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
};

export default ReportAnalyticsChart;
