
import React from "react";
import {
    FileText,
    Clock,
    CheckCircle,
    XCircle,
    CheckCheck
} from "lucide-react";

const ReportStats = ({ stats, loading }) => {
    const items = [
        { label: "Total Reports", value: stats.total, icon: FileText, color: "blue" },
        { label: "Pending", value: stats.pending, icon: Clock, color: "orange" },
        { label: "Approved", value: stats.approved, icon: CheckCircle, color: "green" },
        { label: "Rejected", value: stats.rejected, icon: XCircle, color: "red" },
        { label: "Resolved", value: stats.resolved, icon: CheckCheck, color: "purple" }
    ];

    return (
        <div className="admin-report-stats">
            {items.map(item => {
                const Icon = item.icon;

                return (
                    <div className="admin-report-stat" key={item.label}>
                        <div className={`admin-report-stat-icon ${item.color}`}>
                            <Icon size={20} />
                        </div>

                        <div>
                            <strong>
                                {loading ? "—" : item.value}
                            </strong>
                            <span>{item.label}</span>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default ReportStats;
