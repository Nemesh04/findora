
import React, { useState } from "react";
import { Check, X } from "lucide-react";

const MatchActions = ({ match, onStatusUpdate }) => {
    const [updating, setUpdating] = useState(false);

    if (match.status !== "PENDING") {
        return null;
    }

    const update = async (status) => {
        setUpdating(true);

        try {
            await onStatusUpdate(match.id, status);
        } finally {
            setUpdating(false);
        }
    };

    return (
        <div className="match-actions">
            <button
                className="match-accept-btn"
                onClick={() => update("ACCEPTED")}
                disabled={updating}
            >
                <Check size={15} />
                Accept
            </button>

            <button
                className="match-reject-btn"
                onClick={() => update("REJECTED")}
                disabled={updating}
            >
                <X size={15} />
                Reject
            </button>
        </div>
    );
};

export default MatchActions;
