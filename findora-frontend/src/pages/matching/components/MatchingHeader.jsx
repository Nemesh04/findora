
import React from "react";
import { RefreshCw, Sparkles } from "lucide-react";

const MatchingHeader = ({ totalMatches, onRefresh, loading }) => {
    return (
        <div className="matching-header">
            <div>
                <div className="matching-eyebrow">
                    <Sparkles size={15} />
                    INTELLIGENT DISCOVERY
                </div>

                <h1>AI <span>Matches</span></h1>

                <p>
                    Discover possible connections between lost and found items.
                </p>
            </div>

            <button
                className="matching-refresh-btn"
                onClick={onRefresh}
                disabled={loading}
            >
                <RefreshCw
                    size={17}
                    className={loading ? "spin" : ""}
                />
                Refresh
            </button>
        </div>
    );
};

export default MatchingHeader;
