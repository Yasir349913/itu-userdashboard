import { memo } from "react";

const MetricCardSkeleton = memo(function MetricCardSkeleton() {
    return (
        <div className="bg-white rounded-2xl p-5 border border-snow-soft flex flex-col gap-4">
            <div className="flex items-center justify-between">
                <div className="w-9 h-9 rounded-xl bg-snow-soft animate-pulse" />
                <div className="w-14 h-5 rounded-full bg-snow-soft animate-pulse" />
            </div>
            <div className="flex flex-col gap-2">
                <div className="w-3/5 h-7 rounded-lg bg-snow-soft animate-pulse" />
                <div className="w-2/5 h-3 rounded bg-snow-soft animate-pulse" />
            </div>
            <div className="w-3/4 h-3 rounded bg-snow-soft animate-pulse" />
        </div>
    );
});

export default MetricCardSkeleton;