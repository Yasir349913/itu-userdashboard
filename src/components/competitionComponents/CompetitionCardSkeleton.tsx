import { memo } from "react";

const CompetitionCardSkeleton = memo(function CompetitionCardSkeleton() {
    return (
        <div className="bg-white rounded-2xl border border-snow-soft shadow-sm overflow-hidden flex flex-col">
            {/* Top color strip */}
            <div className="h-1.5 bg-snow-soft animate-pulse" />

            <div className="p-5 flex flex-col gap-4">
                {/* Title + badge row */}
                <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col gap-2 flex-1">
                        <div className="w-3/4 h-5 rounded-lg bg-snow-soft animate-pulse" />
                        <div className="w-1/2 h-3 rounded bg-snow-soft animate-pulse" />
                    </div>
                    <div className="w-16 h-6 rounded-full bg-snow-soft animate-pulse shrink-0" />
                </div>

                {/* Meta pills */}
                <div className="flex gap-2 flex-wrap">
                    {[56, 72, 48].map((w, i) => (
                        <div
                            key={i}
                            className="h-6 rounded-full bg-snow-soft animate-pulse"
                            style={{ width: w, animationDelay: `${i * 60}ms` }}
                        />
                    ))}
                </div>

                {/* Description lines */}
                <div className="flex flex-col gap-1.5">
                    <div className="w-full h-3 rounded bg-snow-soft animate-pulse" />
                    <div className="w-4/5 h-3 rounded bg-snow-soft animate-pulse" />
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-snow-soft">
                    <div className="w-24 h-3 rounded bg-snow-soft animate-pulse" />
                    <div className="w-24 h-9 rounded-xl bg-snow-soft animate-pulse" />
                </div>
            </div>
        </div>
    );
});

export default CompetitionCardSkeleton;