import { memo } from "react";

const DonutSkeleton = memo(function DonutSkeleton() {
    return (
        <div className="bg-white rounded-2xl p-5 border border-snow-soft flex flex-col gap-4">
            <div className="flex flex-col gap-2">
                <div className="w-28 h-3 rounded bg-snow-soft animate-pulse" />
                <div className="w-40 h-6 rounded-lg bg-snow-soft animate-pulse" />
            </div>

            <div className="flex items-center gap-5">
                <div className="w-24 h-24 rounded-full bg-snow-soft animate-pulse shrink-0" />
                <div className="flex-1 flex flex-col gap-2.5">
                    {[80, 65, 50, 38].map((w, i) => (
                        <div key={i} className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full bg-snow-soft animate-pulse" />
                            <div
                                className="h-3 rounded bg-snow-soft animate-pulse"
                                style={{ width: `${w}%`, animationDelay: `${i * 70}ms` }}
                            />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
});

export default DonutSkeleton;