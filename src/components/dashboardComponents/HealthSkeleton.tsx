import { memo } from "react";

const HealthSkeleton = memo(function HealthSkeleton() {
    return (
        <div className="bg-white rounded-2xl p-5 border border-snow-soft">
            <div className="w-28 h-3 rounded bg-snow-soft animate-pulse mb-5" />
            <div className="grid grid-cols-4 gap-5">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                            <div className="w-3/5 h-3 rounded bg-snow-soft animate-pulse" />
                            <div className="w-1/5 h-3 rounded bg-snow-soft animate-pulse" />
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-snow-soft animate-pulse" />
                    </div>
                ))}
            </div>
        </div>
    );
});

export default HealthSkeleton;