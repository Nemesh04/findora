
import React from "react";

const MatchScore = ({ score = 0 }) => {
    const percentage = Math.min(100, Math.max(0, Number(score) || 0));

    return (
        <div className="match-score">
            <div
                className="match-score-circle"
                style={{
                    "--score": `${percentage * 3.6}deg`
                }}
            >
                <div className="match-score-inner">
                    <strong>{percentage}%</strong>
                    <span>Match</span>
                </div>
            </div>

            <span className="match-score-label">AI Match Score</span>
        </div>
    );
};

export default MatchScore;
