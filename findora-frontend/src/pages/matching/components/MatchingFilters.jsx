
import React from "react";
import { Search, SlidersHorizontal } from "lucide-react";

const MatchingFilters = ({ filters, setFilters }) => {
    const updateFilter = (key, value) => {
        setFilters(previous => ({
            ...previous,
            [key]: value
        }));
    };

    return (
        <div className="matching-filters">
            <div className="matching-filter-title">
                <SlidersHorizontal size={19} />
                <span>All Matches</span>
            </div>

            <div className="matching-filter-controls">
                <div className="matching-search">
                    <Search size={17} />

                    <input
                        type="text"
                        placeholder="Search items or locations..."
                        value={filters.search}
                        onChange={event =>
                            updateFilter("search", event.target.value)
                        }
                    />
                </div>

                <select
                    value={filters.status}
                    onChange={event =>
                        updateFilter("status", event.target.value)
                    }
                >
                    <option value="ALL">All Status</option>
                    <option value="PENDING">Pending</option>
                    <option value="ACCEPTED">Accepted</option>
                    <option value="REJECTED">Rejected</option>
                </select>

                <select
                    value={filters.minScore}
                    onChange={event =>
                        updateFilter("minScore", event.target.value)
                    }
                >
                    <option value="0">All Scores</option>
                    <option value="50">50% and above</option>
                    <option value="70">70% and above</option>
                    <option value="80">80% and above</option>
                </select>
            </div>
        </div>
    );
};

export default MatchingFilters;
