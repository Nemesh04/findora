
import React from "react";
import { Sparkles } from "lucide-react";
import MatchCard from "./MatchCard";

const MatchingList = ({
    matches,
    loading,
    onViewDetails,
    onStatusUpdate
}) => {
    if (loading) {
        return (
            <div className="matching-empty">
                <div className="matching-loader" />
                <p>Finding possible matches...</p>
            </div>
        );
    }

    if (!matches.length) {
        return (
            <div className="matching-empty">
                <div className="matching-empty-icon">
                    <Sparkles size={30} />
                </div>

                <h3>No matches found</h3>

                <p>
                    Generate matches for your lost reports or change your filters.
                </p>
            </div>
        );
    }

    return (
        <div className="matching-list">
            {matches.map(match => (
                <MatchCard
                    key={match.id}
                    match={match}
                    onViewDetails={onViewDetails}
                    onStatusUpdate={onStatusUpdate}
                />
            ))}
        </div>
    );
};

export default MatchingList;
