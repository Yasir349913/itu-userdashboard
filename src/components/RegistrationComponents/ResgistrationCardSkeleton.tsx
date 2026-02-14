import { memo } from "react";

const RegistrationCardSkeleton = memo(function RegistrationCardSkeleton() {
    return (
        <div className="bg-white rounded-2xl border border-snow-soft shadow-sm overflow-hidden flex flex-col">
            <div className="h-1 bg-snow-soft animate-pulse" />
            <div className="p-5 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <div className="w-20 h-5 rounded-full bg-snow-soft animate-pulse" />
                    <div className="w-24 h-3 rounded bg-snow-soft animate-pulse" />
                </div>
                <div className="flex flex-col gap-2">
                    <div className="w-3/4 h-5 rounded-lg bg-snow-soft animate-pulse" />
                    <div className="w-1/3 h-3 rounded bg-snow-soft animate-pulse" />
                </div>
                <div className="flex gap-2">
                    {[52, 68, 56].map((w, i) => (
                        <div key={i} className="h-5 rounded-full bg-snow-soft animate-pulse" style={{ width: w, animationDelay: `${i * 60}ms` }} />
                    ))}
                </div>
                <div className="flex gap-3">
                    <div className="w-32 h-3 rounded bg-snow-soft animate-pulse" />
                    <div className="w-28 h-3 rounded bg-snow-soft animate-pulse" />
                </div>
                <div className="pt-3 border-t border-snow-soft flex items-center justify-between">
                    <div className="w-24 h-3 rounded bg-snow-soft animate-pulse" />
                    <div className="w-16 h-3 rounded bg-snow-soft animate-pulse" />
                </div>
            </div>
        </div>
    );
});

export default RegistrationCardSkeleton;