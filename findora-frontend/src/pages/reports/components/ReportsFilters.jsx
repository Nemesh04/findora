import React from "react";
import { Filter, RotateCcw } from "lucide-react";

const ReportsFilters = ({
    type,
    setType,
    status,
    setStatus,
    category,
    setCategory,
    categories,
    city,
    setCity,
    onReset
}) => {
    return (
        <div className="reports-filters glass-card">
            <div className="filter-heading">
                <div>
                    <Filter size={18} />
                    <span>Filters</span>
                </div>
                <button className="filter-reset" onClick={onReset}>
                    <RotateCcw size={14} /> Reset
                </button>
            </div>

            <div className="filter-controls">
                <select value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="">All Types</option>
                    <option value="LOST">Lost Items</option>
                    <option value="FOUND">Found Items</option>
                </select>

                <select value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="">All Statuses</option>
                    <option value="PENDING">Pending</option>
                    <option value="APPROVED">Approved</option>
                    <option value="REJECTED">Rejected</option>
                    <option value="RESOLVED">Resolved</option>
                </select>

                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                >
                    <option value="">All Categories</option>
                    {categories.map((item) => (
                        <option key={item.id} value={item.id}>
                            {item.name}
                        </option>
                    ))}
                </select>

                <input
                    type="text"
                    placeholder="Filter by city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                />
            </div>
        </div>
    );
};

export default ReportsFilters;