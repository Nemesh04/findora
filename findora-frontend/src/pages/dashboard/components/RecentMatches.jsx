
import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, Target } from "lucide-react";

const RecentMatches = ({ matches, loading }) => {
    const recentMatches = [...matches]
        .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
        .slice(0, 5);

    return (
        <div className="dashboard-list-card">
            <div className="section-heading">
                <div>
                    <h3>AI Matching Results</h3>
                    <p>Possible lost and found item matches</p>
                </div>

                <Link to="/matching" className="section-link">
                    View all
                </Link>
            </div>

            {loading ? (
                <div className="empty-dashboard-state">
                    Loading matches...
                </div>
            ) : recentMatches.length === 0 ? (
                <div className="empty-dashboard-state">
                    <Sparkles size={34} />
                    <strong>No matches found</strong>
                    <span>New possible matches will appear here.</span>
                </div>
            ) : (
                <div className="recent-match-list">
                    {recentMatches.map((match) => {
                        const lostTitle =
                            match.lost_report?.title ||
                            match.lost_report_title ||
                            `Lost Report #${match.lost_report}`;

                        const foundTitle =
                            match.found_report?.title ||
                            match.found_report_title ||
                            `Found Report #${match.found_report}`;

                        return (
                            <div className="recent-match-item" key={match.id}>
                                <div className="match-icon">
                                    <Target size={20} />
                                </div>

                                <div className="match-info">
                                    <strong>{lostTitle}</strong>
                                    <span className="match-connector">
                                        <ArrowRight size={12} />
                                        {foundTitle}
                                    </span>

                                    <span className={`match-status ${
                                        (match.status || "").toLowerCase()
                                    }`}>
                                        {match.status || "PENDING"}
                                    </span>
                                </div>

                                <div className="match-score">
                                    <strong>{match.total_score ?? 0}%</strong>
                                    <span>Score</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default RecentMatches;
