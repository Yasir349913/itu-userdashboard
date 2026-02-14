import { memo, useCallback, useMemo } from "react";

interface PaginationProps {
    page: number;
    total: number;
    limit: number;
    onChange: (page: number) => void;
}

const Pagination = memo(function Pagination({
    page,
    total,
    limit,
    onChange,
}: PaginationProps) {
    const totalPages = useMemo(() => Math.ceil(total / limit), [total, limit]);

    const handlePrev = useCallback(() => onChange(page - 1), [onChange, page]);
    const handleNext = useCallback(() => onChange(page + 1), [onChange, page]);

    const pages = useMemo(() => {
        // Show max 5 page numbers centred around current
        const range: number[] = [];
        const delta = 2;
        const start = Math.max(1, page - delta);
        const end = Math.min(totalPages, page + delta);
        for (let i = start; i <= end; i++) range.push(i);
        return range;
    }, [page, totalPages]);

    if (totalPages <= 1) return null;

    return (
        <div className="flex items-center justify-between pt-2">
            <p className="text-xs font-mono text-primary-soft">
                Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
            </p>

            <div className="flex items-center gap-1">
                <button
                    onClick={handlePrev}
                    disabled={page === 1}
                    className="w-8 h-8 rounded-lg border border-snow-soft bg-white text-xs text-primary-dark
            hover:border-primary-soft transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                    ‹
                </button>

                {pages[0] > 1 && (
                    <>
                        <button
                            onClick={() => onChange(1)}
                            className="w-8 h-8 rounded-lg border border-snow-soft bg-white text-xs text-primary-dark hover:border-primary-soft transition-colors"
                        >
                            1
                        </button>
                        {pages[0] > 2 && (
                            <span className="w-8 text-center text-xs text-primary-soft">…</span>
                        )}
                    </>
                )}

                {pages.map((p) => (
                    <button
                        key={p}
                        onClick={() => onChange(p)}
                        className={`w-8 h-8 rounded-lg border text-xs font-semibold transition-all duration-150 ${p === page
                                ? "bg-gradient-to-b from-primary-dark to-primary text-white border-primary-dark shadow-sm"
                                : "border-snow-soft bg-white text-primary-dark hover:border-primary-soft"
                            }`}
                    >
                        {p}
                    </button>
                ))}

                {pages[pages.length - 1] < totalPages && (
                    <>
                        {pages[pages.length - 1] < totalPages - 1 && (
                            <span className="w-8 text-center text-xs text-primary-soft">…</span>
                        )}
                        <button
                            onClick={() => onChange(totalPages)}
                            className="w-8 h-8 rounded-lg border border-snow-soft bg-white text-xs text-primary-dark hover:border-primary-soft transition-colors"
                        >
                            {totalPages}
                        </button>
                    </>
                )}

                <button
                    onClick={handleNext}
                    disabled={page === totalPages}
                    className="w-8 h-8 rounded-lg border border-snow-soft bg-white text-xs text-primary-dark
            hover:border-primary-soft transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                    ›
                </button>
            </div>
        </div>
    );
});

export default Pagination;