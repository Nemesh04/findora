import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const ReportsPagination = ({ page, totalPages, onPageChange }) => {
    if (totalPages <= 1) return null;

    return (
        <div className="reports-pagination">
            <button
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
            >
                <ChevronLeft size={17} /> Previous
            </button>

            <span>
                Page <strong>{page}</strong> of <strong>{totalPages}</strong>
            </span>

            <button
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
            >
                Next <ChevronRight size={17} />
            </button>
        </div>
    );
};

export default ReportsPagination;