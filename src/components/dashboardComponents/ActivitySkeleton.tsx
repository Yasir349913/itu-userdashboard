import { memo } from "react";

const ActivitySkeleton = memo(function ActivitySkeleton() {
    return (
        <div className="bg-white rounded-2xl p-5 border border-snow-soft flex flex-col gap-1">
            <div className="flex items-center justify-between mb-2">
                <div className="w-28 h-3 rounded bg-snow-soft animate-pulse" />
                <div className="w-10 h-3 rounded bg-snow-soft animate-pulse" />
            </div>

            {Array.from({ length: 5 }).map((_, i) => (
                <div
                    key={i}
                    className="flex items-center gap-3 py-2.5 px-2"
                    style={{ animationDelay: `${i * 80}ms` }}
                >
                    <div className="w-8 h-8 rounded-xl bg-snow-soft animate-pulse shrink-0" />
                    <div className="flex-1 flex flex-col gap-1.5">
                        <div className="w-3/4 h-3 rounded bg-snow-soft animate-pulse" />
                        <div className="w-1/3 h-2.5 rounded bg-snow-soft animate-pulse" />
                    </div>
                </div>
            ))}
        </div>
    );
});

export default ActivitySkeleton;