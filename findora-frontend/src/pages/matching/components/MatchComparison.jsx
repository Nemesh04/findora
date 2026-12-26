
import React from "react";

const factors = [
    { key: "category_score", label: "Category Match" },
    { key: "description_score", label: "Description Match" },
    { key: "location_score", label: "Location Match" },
    { key: "date_score", label: "Date Match" }
];

const MatchComparison = ({ match }) => {
    return (
        <div className="comparison-card">
            <div className="comparison-heading">
                <h3>Matching Factors</h3>
                <p>How the system calculated this match</p>
            </div>

            <div className="comparison-factors">
                {factors.map(factor => {
                    const score = Number(match?.[factor.key] || 0);

                    return (
                        <div className="comparison-factor" key={factor.key}>
                            <div className="comparison-factor-heading">
                                <span>{factor.label}</span>
                                <strong>{score}%</strong>
                            </div>

                            <div className="comparison-progress">
                                <div
                                    style={{
                                        width: `${Math.min(100, (score / 25) * 100)}%`
                                    }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="comparison-total">
                <span>Overall Match Score</span>
                <strong>{Number(match?.total_score || 0)}%</strong>
            </div>
        </div>
    );
};

export default MatchComparison;
