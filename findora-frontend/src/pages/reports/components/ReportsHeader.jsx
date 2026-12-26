import React from "react";
import { Plus, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ReportsHeader = ({ search, setSearch }) => {
    const navigate = useNavigate();

    return (
        <div className="reports-header">
            <div>
                <span className="reports-eyebrow">FINDORA / MANAGEMENT</span>
                <h1>Lost & Found Reports</h1>
                <p>Discover, manage and track lost and found items.</p>
            </div>

            <div className="reports-header-actions">
                <div className="reports-search">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search reports..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <button
                    className="btn reports-create-btn"
                    onClick={() => navigate("/reports/create")}
                >
                    <Plus size={18} /> Create Report
                </button>
            </div>
        </div>
    );
};

export default ReportsHeader;