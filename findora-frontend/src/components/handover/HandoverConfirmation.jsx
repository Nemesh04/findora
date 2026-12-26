
import React, { useCallback, useEffect, useState } from "react";

import {
    CheckCircle2,
    Clock3,
    Handshake,
    LoaderCircle,
    ShieldCheck,
} from "lucide-react";

import toast from "react-hot-toast";

import API from "../../services/api";
import "./HandoverConfirmation.css";

// ========================================
// GET LOGGED-IN USER ID
// ========================================

const getUserId = () => {

    try {

        const user = JSON.parse(
            localStorage.getItem("user") || "{}"
        );

        return (
            user.id ??
            user.user?.id ??
            user.user_id ??
            null
        );

    } catch {

        return null;

    }
};

// ========================================
// HANDOVER CONFIRMATION
// ========================================

const HandoverConfirmation = ({ matchId }) => {

    const [match, setMatch] = useState(null);

    const [loading, setLoading] = useState(true);

    const [submitting, setSubmitting] = useState(false);

    const currentUserId = getUserId();

    // ========================================
    // LOAD HANDOVER DETAILS
    // ========================================

    const loadHandover = useCallback(async () => {

        if (!matchId) {

            setLoading(false);

            return;

        }

        try {

            const response = await API.get(
                `/matching/handover/${matchId}/`
            );

            const payload =
                response.data?.data ?? response.data;

            setMatch(payload);

        } catch (error) {

            console.error(
                "Handover Details Error:",
                error.response?.data || error
            );

            toast.error(
                error.response?.data?.message ||
                "Unable to load handover details."
            );

        } finally {

            setLoading(false);

        }

    }, [matchId]);

    useEffect(() => {

        loadHandover();

    }, [loadHandover]);

    // ========================================
    // CONFIRM HANDOVER
    // ========================================

    const handleConfirm = async () => {

        if (!matchId || submitting || !match) return;

        const isFoundUser =
            String(currentUserId) === String(match.found_user_id);

        const isLostUser =
            String(currentUserId) === String(match.lost_user_id);

        if (!isFoundUser && !isLostUser) {

            toast.error(
                "You are not a participant in this match."
            );

            return;

        }

        const alreadyConfirmed = isFoundUser
            ? match.found_confirmed
            : match.lost_confirmed;

        if (alreadyConfirmed) {

            toast.error("You have already confirmed.");

            return;

        }

        try {

            setSubmitting(true);

            const response = await API.post(
                `/matching/handover/${matchId}/confirm/`
            );

            const updatedMatch =
                response.data?.data ?? response.data;

            setMatch(updatedMatch);

            toast.success(
                response.data?.message ||
                "Your confirmation has been saved."
            );

            await loadHandover();

        } catch (error) {

            console.error(
                "Handover Confirmation Error:",
                error.response?.data || error
            );

            toast.error(
                error.response?.data?.message ||
                "Unable to confirm handover."
            );

        } finally {

            setSubmitting(false);

        }

    };

    // ========================================
    // LOADING
    // ========================================

    if (loading) {

        return (

            <div className="handover-loading">

                <LoaderCircle
                    className="handover-spin"
                    size={20}
                />

                Loading handover status...

            </div>

        );

    }

    if (!match) return null;

    if (match.status !== "ACCEPTED") return null;

    // ========================================
    // USER ROLE
    // ========================================

    const isFoundUser =
        String(currentUserId) === String(match.found_user_id);

    const isLostUser =
        String(currentUserId) === String(match.lost_user_id);

    if (!isFoundUser && !isLostUser) return null;

    // ========================================
    // CONFIRMATION STATUS
    // ========================================

    const myConfirmation = isFoundUser
        ? match.found_confirmed
        : match.lost_confirmed;

    const otherConfirmation = isFoundUser
        ? match.lost_confirmed
        : match.found_confirmed;

    const completed =
        match.handover_status === "COMPLETED" ||
        (
            match.found_confirmed &&
            match.lost_confirmed
        );

    const waitingForOther =
        myConfirmation && !otherConfirmation;

    const buttonText = isFoundUser
        ? "Confirm Item Handed Over"
        : "Confirm Item Received";

    // ========================================
    // RENDER
    // ========================================

    return (

        <section className="handover-card">

            {/* HEADER */}

            <div className="handover-card-header">

                <div className="handover-icon">
                    <Handshake size={23} />
                </div>

                <div>

                    <h3>
                        Item Handover Confirmation
                    </h3>

                    <p>
                        Confirm the successful exchange of the item.
                    </p>

                </div>

            </div>

            {/* PROGRESS */}

            <div className="handover-progress">

                {/* FOUND USER */}

                <div
                    className={`handover-step ${
                        match.found_confirmed
                            ? "completed"
                            : ""
                    }`}
                >

                    <span className="handover-step-icon">

                        {match.found_confirmed ? (
                            <CheckCircle2 size={19} />
                        ) : (
                            <Clock3 size={19} />
                        )}

                    </span>

                    <div>

                        <strong>Found User</strong>

                        <p>
                            {match.found_confirmed
                                ? "Item handed over confirmed"
                                : "Waiting for handover confirmation"}
                        </p>

                    </div>

                </div>

                {/* LOST USER */}

                <div
                    className={`handover-step ${
                        match.lost_confirmed
                            ? "completed"
                            : ""
                    }`}
                >

                    <span className="handover-step-icon">

                        {match.lost_confirmed ? (
                            <CheckCircle2 size={19} />
                        ) : (
                            <Clock3 size={19} />
                        )}

                    </span>

                    <div>

                        <strong>Lost User</strong>

                        <p>
                            {match.lost_confirmed
                                ? "Item received confirmed"
                                : "Waiting for receiving confirmation"}
                        </p>

                    </div>

                </div>

            </div>

            {/* COMPLETED */}

            {completed ? (

                <div className="handover-completed">

                    <CheckCircle2 size={21} />

                    <div>

                        <strong>
                            Item Recovery Completed!
                        </strong>

                        <p>
                            Both participants have confirmed the handover.
                            Reports are resolved.
                        </p>

                    </div>

                </div>

            ) : waitingForOther ? (

                /* WAITING FOR OTHER USER */

                <div className="handover-waiting">

                    <Clock3 size={20} />

                    <div>

                        <strong>
                            Your confirmation is saved.
                        </strong>

                        <p>
                            Waiting for the other participant to confirm.
                        </p>

                    </div>

                </div>

            ) : (

                /* CONFIRMATION ACTION */

                <div className="handover-action">

                    <p>
                        {isFoundUser
                            ? "Confirm only after you have physically handed over the item."
                            : "Confirm only after you have physically received the item."}
                    </p>

                    <button
                        type="button"
                        onClick={handleConfirm}
                        disabled={submitting || myConfirmation}
                    >

                        {submitting ? (

                            <>

                                <LoaderCircle
                                    size={18}
                                    className="handover-spin"
                                />

                                Saving Confirmation...

                            </>

                        ) : (

                            <>

                                <ShieldCheck size={18} />

                                {buttonText}

                            </>

                        )}

                    </button>

                </div>

            )}

        </section>

    );

};

export default HandoverConfirmation;
