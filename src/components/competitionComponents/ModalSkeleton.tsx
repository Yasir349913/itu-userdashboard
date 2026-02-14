import { memo } from "react";

const ModalSkeleton = memo(function ModalSkeleton() {
    return (
        <div className="flex flex-col gap-5 p-6">
            {/* Header */}
            <div className="flex flex-col gap-2 pb-4 border-b border-snow-soft">
                <div className="w-48 h-6 rounded-lg bg-snow-soft animate-pulse" />
                <div className="w-64 h-3 rounded bg-snow-soft animate-pulse" />
            </div>

            {/* Fields */}
            <div className="flex flex-col gap-4">
                {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex flex-col gap-1.5">
                        <div className="w-24 h-3 rounded bg-snow-soft animate-pulse" />
                        <div className="w-full h-11 rounded-xl bg-snow-soft animate-pulse" style={{ animationDelay: `${i * 70}ms` }} />
                    </div>
                ))}
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 pt-2">
                <div className="w-20 h-10 rounded-xl bg-snow-soft animate-pulse" />
                <div className="w-32 h-10 rounded-xl bg-snow-soft animate-pulse" />
            </div>
        </div>
    );
});

export default ModalSkeleton;