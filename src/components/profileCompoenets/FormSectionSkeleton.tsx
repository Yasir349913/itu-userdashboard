import { memo } from "react";

const FormSectionSkeleton = memo(function FormSectionSkeleton() {
    return (
        <div className="bg-white rounded-2xl border border-snow-soft shadow-sm p-6 flex flex-col gap-5">
            {/* Title */}
            <div className="flex items-center justify-between pb-4 border-b border-snow-soft">
                <div className="flex flex-col gap-2">
                    <div className="w-36 h-5 rounded-lg bg-snow-soft animate-pulse" />
                    <div className="w-52 h-3 rounded bg-snow-soft animate-pulse" />
                </div>
                <div className="w-8 h-8 rounded-xl bg-snow-soft animate-pulse" />
            </div>

            {/* Fields */}
            <div className="grid grid-cols-2 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex flex-col gap-2">
                        <div className="w-20 h-3 rounded bg-snow-soft animate-pulse" />
                        <div className="w-full h-11 rounded-xl bg-snow-soft animate-pulse" />
                    </div>
                ))}
            </div>

            {/* Button */}
            <div className="flex justify-end pt-2">
                <div className="w-32 h-10 rounded-xl bg-snow-soft animate-pulse" />
            </div>
        </div>
    );
});

export default FormSectionSkeleton;