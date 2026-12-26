
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import {
    ArrowLeft,
    MapPin,
    CalendarDays,
    Sparkles,
    MessageCircle,
    LoaderCircle
} from "lucide-react";

import toast from "react-hot-toast";

import API from "../../services/api";
import chatService from "../../services/chatServices";

import MatchScore from "./components/MatchScore";
import MatchStatusBadge from "./components/MatchStatusBadge";
import MatchComparison from "./components/MatchComparison";
import MatchActions from "./components/MatchActions";

import HandoverConfirmation from "../../components/handover/HandoverConfirmation";

const MatchDetails = () => {

    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [match, setMatch] = useState(
        location.state?.match || null
    );

    const [loading, setLoading] = useState(
        !location.state?.match
    );

    const [startingChat, setStartingChat] = useState(false);

    // ========================================
    // FETCH MATCH DETAILS
    // ========================================

    useEffect(() => {

        if (match && String(match.id) === String(id)) {
            return;
        }

        const fetchMatch = async () => {

            setLoading(true);

            try {

                const response = await API.get("/matching/");

                const payload =
                    response.data?.data ?? response.data;

                const matches = Array.isArray(payload)
                    ? payload
                    : payload?.results || payload?.data || [];

                const foundMatch = matches.find(
                    item => String(item.id) === String(id)
                );

                if (!foundMatch) {

                    toast.error("Match not found.");

                    navigate("/matching", {
                        replace: true
                    });

                    return;
                }

                setMatch(foundMatch);

            } catch (error) {

                console.error(
                    "Match Details Error:",
                    error.response?.data || error
                );

                toast.error("Unable to load match details.");

            } finally {

                setLoading(false);

            }
        };

        fetchMatch();

    }, [id, match, navigate]);

    // ========================================
    // UPDATE MATCH STATUS
    // ========================================

    const handleStatusUpdate = async (matchId, status) => {

        try {

            const response = await API.patch(
                `/matching/status/${matchId}/`,
                { status }
            );

            const updatedMatch =
                response.data?.data ?? response.data;

            setMatch(previous => ({
                ...previous,
                ...updatedMatch,
                status
            }));

            toast.success(
                status === "ACCEPTED"
                    ? "Match accepted successfully."
                    : "Match rejected successfully."
            );

        } catch (error) {

            console.error(
                "Match Status Error:",
                error.response?.data || error
            );

            toast.error(
                error.response?.data?.message ||
                "Unable to update match."
            );

        }
    };

    // ========================================
    // START CHAT
    // ========================================

    const handleStartChat = async () => {

        if (!match?.id || match.status !== "ACCEPTED") {

            toast.error(
                "Chat is available only for accepted matches."
            );

            return;
        }

        try {

            setStartingChat(true);

            const response = await chatService.createConversation(
                match.id
            );

            const conversation = response?.data;

            if (!response?.success || !conversation?.id) {

                throw new Error(
                    response?.message ||
                    "Unable to open conversation."
                );

            }

            toast.success(
                response.created
                    ? "Conversation started successfully."
                    : "Opening existing conversation."
            );

            navigate("/chat", {
                state: {
                    conversationId: conversation.id
                }
            });

        } catch (error) {

            console.error(
                "Start Chat Error:",
                error.response?.data || error
            );

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to start chat."
            );

        } finally {

            setStartingChat(false);

        }
    };

    // ========================================
    // LOADING
    // ========================================

    if (loading) {

        return (

            <div className="match-details-loading">

                <div className="matching-loader" />

                <p>Loading match details...</p>

            </div>

        );
    }

    if (!match) return null;

    // ========================================
    // RENDER
    // ========================================

    return (

        <div className="match-details-page">

            {/* BACK BUTTON */}

            <button
                className="match-back-btn"
                onClick={() => navigate("/matching")}
            >

                <ArrowLeft size={18} />

                Back to Matches

            </button>

            {/* HEADER */}

            <div className="match-details-header">

                <div>

                    <div className="matching-eyebrow">

                        <Sparkles size={15} />

                        MATCH INFORMATION

                    </div>

                    <h1>
                        Match <span>Details</span>
                    </h1>

                    <p>
                        Review the matching information before taking action.
                    </p>

                </div>

                <MatchStatusBadge status={match.status} />

            </div>

            {/* MATCH SUMMARY */}

            <div className="match-details-summary">

                <div>

                    <span className="details-label">
                        LOST ITEM
                    </span>

                    <h2>
                        {match.lost_report_title || "Lost Item"}
                    </h2>

                    <p>
                        Your reported missing item
                    </p>

                </div>

                <div className="details-connector">

                    <Sparkles size={24} />

                </div>

                <div>

                    <span className="details-label">
                        FOUND ITEM
                    </span>

                    <h2>
                        {match.found_report_title || "Found Item"}
                    </h2>

                    <p>
                        {match.found_report_description ||
                            "Potentially matching found item"}
                    </p>

                </div>

                <MatchScore score={match.total_score} />

            </div>

            {/* MATCH INFORMATION */}

            <div className="match-details-grid">

                <MatchComparison match={match} />

                <div className="match-information-card">

                    <h3>Found Item Information</h3>

                    <div className="match-information-row">

                        <MapPin size={17} />

                        <div>

                            <span>Location</span>

                            <strong>
                                {[
                                    match.found_report_location,
                                    match.found_report_city
                                ]
                                    .filter(Boolean)
                                    .join(", ") || "Not available"}
                            </strong>

                        </div>

                    </div>

                    <div className="match-information-row">

                        <CalendarDays size={17} />

                        <div>

                            <span>Match Created</span>

                            <strong>
                                {match.created_at
                                    ? new Date(
                                        match.created_at
                                    ).toLocaleString()
                                    : "Not available"}
                            </strong>

                        </div>

                    </div>

                    <div className="match-information-row">

                        <Sparkles size={17} />

                        <div>

                            <span>Match ID</span>

                            <strong>
                                #{match.id}
                            </strong>

                        </div>

                    </div>

                </div>

            </div>

            {/* PENDING MATCH ACTIONS */}

            {match.status === "PENDING" &&
                match.can_update === true && (

                    <div className="match-details-actions">

                        <div>

                            <h3>Review this match</h3>

                            <p>
                                Accept if you believe the found item
                                matches your lost report.
                            </p>

                        </div>

                        <MatchActions
                            match={match}
                            onStatusUpdate={handleStatusUpdate}
                        />

                    </div>

                )}

            {/* ACCEPTED MATCH */}

            {match.status === "ACCEPTED" && (

                <>

                    <div className="match-details-actions">

                        <div>

                            <h3>Match Accepted!</h3>

                            <p>
                                You can now connect with the other person
                                to discuss the recovered item.
                            </p>

                        </div>

                        <button
                            type="button"
                            className="match-start-chat-btn"
                            onClick={handleStartChat}
                            disabled={startingChat}
                        >

                            {startingChat ? (

                                <>

                                    <LoaderCircle
                                        size={18}
                                        className="chat-send-loader"
                                    />

                                    Opening Chat...

                                </>

                            ) : (

                                <>

                                    <MessageCircle size={18} />

                                    Start Chat

                                </>

                            )}

                        </button>

                    </div>

                    {/* HANDOVER CONFIRMATION */}

                    <HandoverConfirmation
                        matchId={match.id}
                    />

                </>

            )}

        </div>

    );

};

export default MatchDetails;
