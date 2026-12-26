
import React from "react";
import {
    MapPin,
    CalendarDays,
    ArrowRight,
    Sparkles
} from "lucide-react";

import MatchScore from "./MatchScore";
import MatchStatusBadge from "./MatchStatusBadge";
import MatchActions from "./MatchActions";

const MatchCard = ({
    match,
    onViewDetails,
    onStatusUpdate
}) => {
    return (
        <article className="match-card">

            <div className="match-card-top">

                <div className="match-card-label">
                    <Sparkles size={15} />
                    AI SUGGESTED MATCH
                </div>

                <MatchStatusBadge status={match.status} />

            </div>

            <div className="match-card-body">

                <div className="match-item-column lost-column">

                    <span className="match-item-type">
                        LOST ITEM
                    </span>

                    <h3>
                        {match.lost_report_title || "Lost Item"}
                    </h3>

                    <p>Your reported missing item</p>

                </div>

                <div className="match-connection">

                    <div className="match-connection-line" />

                    <div className="match-connection-icon">
                        <Sparkles size={19} />
                    </div>

                    <div className="match-connection-line" />

                </div>

                <div className="match-item-column found-column">

                    <span className="match-item-type">
                        FOUND ITEM
                    </span>

                    <h3>
                        {match.found_report_title || "Found Item"}
                    </h3>

                    <p>
                        {match.found_report_description ||
                            "A potentially matching found item."}
                    </p>

                </div>

                <MatchScore score={match.total_score} />

            </div>

            <div className="match-card-meta">

                <span>
                    <MapPin size={15} />

                    {[
                        match.found_report_location,
                        match.found_report_city
                    ].filter(Boolean).join(", ") ||
                        "Location unavailable"}
                </span>

                <span>
                    <CalendarDays size={15} />

                    {match.created_at
                        ? new Date(
                            match.created_at
                        ).toLocaleDateString()
                        : "Date unavailable"}
                </span>

            </div>

            <div className="match-card-footer">

                <button
                    className="match-details-btn"
                    onClick={() => onViewDetails(match)}
                >
                    View Details
                    <ArrowRight size={16} />
                </button>

                {match.can_update === true &&
                    match.status === "PENDING" && (

                    <MatchActions
                        match={match}
                        onStatusUpdate={onStatusUpdate}
                    />
                )}

            </div>

        </article>
    );
};

export default MatchCard;
