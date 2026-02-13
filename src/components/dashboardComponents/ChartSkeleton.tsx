import { memo } from "react";

const ChartSkeleton = memo(function ChartSkeleton() {
    const bars = [55, 75, 45, 90, 70, 85, 60, 95, 65, 80, 50, 88];

    return (
        <div className="bg-white rounded-2xl p-5 border border-snow-soft flex flex-col gap-4">
            <div className="flex items-start justify-between">
                <div className="flex flex-col gap-2">
                    <div className="w-24 h-3 rounded bg-snow-soft animate-pulse" />
                    <div className="w-40 h-6 rounded-lg bg-snow-soft animate-pulse" />
                </div>
                <div className="w-16 h-5 rounded-full bg-snow-soft animate-pulse" />
            </div>

            <div className="flex items-end gap-1.5 h-24 w-full">
                {bars.map((h, i) => (
                    <div
                        key={i}
                        className="flex-1 rounded-t-sm bg-snow-soft animate-pulse"
                        style={{ height: `${h}%`, animationDelay: `${i * 60}ms` }}
                    />
                ))}
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-snow-soft">
                {[70, 55, 80].map((w, i) => (
                    <div key={i} className="flex flex-col gap-1.5">
                        <div className="h-2.5 rounded bg-snow-soft animate-pulse" style={{ width: `${w}%` }} />
                        <div className="w-4/5 h-5 rounded-md bg-snow-soft animate-pulse" />
                    </div>
                ))}
            </div>
        </div>
    );
});

export default ChartSkeleton;