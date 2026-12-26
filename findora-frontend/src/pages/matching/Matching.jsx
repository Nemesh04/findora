
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { RefreshCw, Sparkles } from "lucide-react";

import API from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import MatchingHeader from "./components/MatchingHeader";
import MatchingStats from "./components/MatchingStats";
import MatchingFilters from "./components/MatchingFilters";
import MatchingList from "./components/MatchingList";

import "./Matching.css";

const getPayload = (response) => {
    return response?.data?.data ?? response?.data ?? {};
};

const getArray = (response) => {
    const payload = getPayload(response);

    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.results)) return payload.results;
    if (Array.isArray(payload?.data)) return payload.data;

    return [];
};

const Matching = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const isAdmin =
        user?.role === "ADMIN" || user?.is_staff === true;

    const canGenerate =
        isAdmin || user?.role === "USER";

    const [matches, setMatches] = useState([]);
    const [lostReports, setLostReports] = useState([]);

    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [selectedReport, setSelectedReport] = useState("");

    const [filters, setFilters] = useState({
        status: "ALL",
        search: "",
        minScore: "0"
    });

    const fetchMatchingData = useCallback(async () => {
        setLoading(true);

        try {
            const [matchResponse, reportResponse] = await Promise.all([
                API.get("/matching/"),
                API.get("/reports/")
            ]);

            const matchData = getArray(matchResponse);
            const reportData = getArray(reportResponse);

            setMatches(matchData);

            setLostReports(
                reportData.filter((report) => {
                    const isLost = report.report_type === "LOST";
                    const isActive = report.is_active !== false;
                    const isApproved = report.status === "APPROVED";

                    const isOwner =
                        String(report.user) === String(user?.id) ||
                        String(report.user_id) === String(user?.id);

                    return (
                        isLost &&
                        isActive &&
                        isApproved &&
                        (isAdmin || isOwner)
                    );
                })
            );

        } catch (error) {
            console.error(
                "Matching API Error:",
                error.response?.data || error
            );

            toast.error(
                error.response?.data?.message ||
                "Unable to load matching data."
            );
        } finally {
            setLoading(false);
        }
    }, [isAdmin, user?.id]);

    useEffect(() => {
        fetchMatchingData();
    }, [fetchMatchingData]);

    const handleGenerateMatches = async () => {
        if (!canGenerate) {
            toast.error("You do not have permission to generate matches.");
            return;
        }

        if (!selectedReport) {
            toast.error("Please select a lost report first.");
            return;
        }

        setGenerating(true);

        try {
            const response = await API.post(
                `/matching/generate/${selectedReport}/`,
                {}
            );

            const payload = getPayload(response);
            const total =
                payload?.total_matches ??
                payload?.data?.length ??
                0;

            toast.success(
                payload?.message ||
                `${total} matching record(s) generated.`
            );

            setSelectedReport("");
            await fetchMatchingData();

        } catch (error) {
            console.error(
                "Generate Match Error:",
                error.response?.data || error
            );

            toast.error(
                error.response?.data?.message ||
                "Unable to generate matches."
            );
        } finally {
            setGenerating(false);
        }
    };

    const handleStatusUpdate = async (matchId, status) => {
        try {
            await API.patch(
                `/matching/status/${matchId}/`,
                { status }
            );

            toast.success(
                status === "ACCEPTED"
                    ? "Match accepted successfully."
                    : "Match rejected successfully."
            );

            await fetchMatchingData();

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

    const filteredMatches = useMemo(() => {
        return matches.filter((match) => {
            const statusMatch =
                filters.status === "ALL" ||
                match.status === filters.status;

            const scoreMatch =
                Number(match.total_score || 0) >=
                Number(filters.minScore);

            const searchText = filters.search.toLowerCase();

            const searchableText = [
                match.lost_report_title,
                match.found_report_title,
                match.found_report_description,
                match.found_report_location,
                match.found_report_city
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            const textMatch = searchableText.includes(searchText);

            return statusMatch && scoreMatch && textMatch;
        });
    }, [matches, filters]);

    const stats = useMemo(() => ({
        total: matches.length,
        pending: matches.filter(
            item => item.status === "PENDING"
        ).length,
        accepted: matches.filter(
            item => item.status === "ACCEPTED"
        ).length,
        rejected: matches.filter(
            item => item.status === "REJECTED"
        ).length
    }), [matches]);

    const openDetails = (match) => {
        navigate(`/matching/${match.id}`, {
            state: { match }
        });
    };

    return (
        <div className="matching-page">

            <MatchingHeader
                totalMatches={matches.length}
                onRefresh={fetchMatchingData}
                loading={loading}
            />

            <MatchingStats
                stats={stats}
                loading={loading}
            />

            {canGenerate && (
                <section className="matching-generate-panel">

                    <div className="generate-panel-icon">
                        <Sparkles size={24} />
                    </div>

                    <div className="generate-panel-content">

                        <h3>Discover New Matches</h3>

                        <p>
                            {isAdmin
                                ? "Select an approved lost report to discover possible matching found items."
                                : "Select one of your lost reports to find possible matching found items."
                            }
                        </p>

                        <div className="generate-controls">

                            <select
                                className="matching-select"
                                value={selectedReport}
                                onChange={(event) =>
                                    setSelectedReport(event.target.value)
                                }
                            >
                                <option value="">
                                    Select a lost report
                                </option>

                                {lostReports.map(report => (
                                    <option
                                        key={report.id}
                                        value={report.id}
                                    >
                                        {report.title}
                                    </option>
                                ))}
                            </select>

                            <button
                                className="matching-generate-btn"
                                onClick={handleGenerateMatches}
                                disabled={
                                    generating ||
                                    !selectedReport ||
                                    loading
                                }
                            >
                                {generating ? (
                                    <>
                                        <RefreshCw
                                            size={17}
                                            className="spin"
                                        />
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles size={17} />
                                        Generate Matches
                                    </>
                                )}
                            </button>

                        </div>

                        {lostReports.length === 0 && (
                            <span className="generate-hint">
                                {isAdmin
                                    ? "No approved active lost reports available."
                                    : "You need an approved lost report before generating matches."
                                }
                            </span>
                        )}

                    </div>
                </section>
            )}

            <MatchingFilters
                filters={filters}
                setFilters={setFilters}
            />

            <MatchingList
                matches={filteredMatches}
                loading={loading}
                onViewDetails={openDetails}
                onStatusUpdate={handleStatusUpdate}
            />

        </div>
    );
};

export default Matching;
