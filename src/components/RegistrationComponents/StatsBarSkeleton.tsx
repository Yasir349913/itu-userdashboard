import { memo } from "react";

const StatsBarSkeleton = memo(function StatsBarSkeleton() {
  return (
    <div className="grid grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl border border-snow-soft shadow-sm p-4 flex flex-col gap-2">
          <div className="w-8 h-8 rounded-xl bg-snow-soft animate-pulse" />
          <div className="w-10 h-6 rounded-lg bg-snow-soft animate-pulse" />
          <div className="w-20 h-3 rounded bg-snow-soft animate-pulse" />
        </div>
      ))}
    </div>
  );
});

export default StatsBarSkeleton;