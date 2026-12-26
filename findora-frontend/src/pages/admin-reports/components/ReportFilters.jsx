
import React from "react";
import { Search, Filter } from "lucide-react";

const ReportFilters = ({
    search,
    setSearch,
    status,
    setStatus,
    type,
    setType,
    resultCount
}) => {
    return (
        <div className="admin-report-filters">
            <div className="admin-report-search">
                <Search size={18} />
                <input
                    type="text"
                    placeholder="Search title, location, category..."
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                />
            </div>

            <div className="admin-report-select">
                <Filter size={16} />
                <select
                    value={status}
                    onChange={event => setStatus(event.target.value)}
                >
                    <option value="ALL">All Status</option>
                    <option value="PENDING">Pending</option>
                    <option value="APPROVED">Approved</option>
                    <option value="REJECTED">Rejected</option>
                    <option value="RESOLVED">Resolved</option>
                </select>
            </div>

            <div className="admin-report-select">
                <select
                    value={type}
                    onChange={event => setType(event.target.value)}
                >
                    <option value="ALL">All Types</option>
                    <option value="LOST">Lost</option>
                    <option value="FOUND">Found</option>
                </select>
            </div>

            <span className="admin-report-result-count">
                {resultCount} results
            </span>
        </div>
    );
};

export default ReportFilters;
