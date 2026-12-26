
import React from "react";
import { Clock3, CheckCircle2, XCircle } from "lucide-react";

const MatchStatusBadge = ({ status }) => {
    const config = {
        PENDING: {
            label: "Pending",
            icon: Clock3,
            className: "pending"
        },
        ACCEPTED: {
            label: "Accepted",
            icon: CheckCircle2,
            className: "accepted"
        },
        REJECTED: {
            label: "Rejected",
            icon: XCircle,
            className: "rejected"
        }
    };

    const current = config[status] || {
        label: status || "Unknown",
        icon: Clock3,
        className: "pending"
    };

    const Icon = current.icon;

    return (
        <span className={`match-status-badge ${current.className}`}>
            <Icon size={14} />
            {current.label}
        </span>
    );
};

export default MatchStatusBadge;
