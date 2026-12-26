import React from "react";

const ReportStatusBadge = ({ status }) => {
    const value = (status || "PENDING").toUpperCase();

    return (
        <span className={`report-status status-${value.toLowerCase()}`}>
            <span className="status-dot"></span>
            {value}
        </span>
    );
};

export default ReportStatusBadge;