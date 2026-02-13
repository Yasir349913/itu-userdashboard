import { memo } from "react";

const ProfileHeaderSkeleton = memo(function ProfileHeaderSkeleton() {
    return (
        <div className="bg-white rounded-2xl border border-snow-soft shadow-sm overflow-hidden">
            {/* Banner */}
            <div className="h-28 bg-snow-soft animate-pulse" />

            <div className="px-6 pb-6">
                {/* Avatar + actions row */}
                <div className="flex items-end justify-between -mt-10 mb-5">
                    <div className="w-20 h-20 rounded-2xl bg-snow-soft animate-pulse border-4 border-white" />
                    <div className="flex gap-2 mb-1">
                        <div className="w-24 h-9 rounded-xl bg-snow-soft animate-pulse" />
                        <div className="w-9 h-9 rounded-xl bg-snow-soft animate-pulse" />
                    </div>
                </div>

                {/* Name + meta */}
                <div className="flex flex-col gap-2">
                    <div className="w-40 h-6 rounded-lg bg-snow-soft animate-pulse" />
                    <div className="w-52 h-3.5 rounded bg-snow-soft animate-pulse" />
                    <div className="flex gap-3 mt-1">
                        <div className="w-24 h-3 rounded bg-snow-soft animate-pulse" />
                        <div className="w-20 h-3 rounded bg-snow-soft animate-pulse" />
                    </div>
                </div>
            </div>
        </div>
    );
});

export default ProfileHeaderSkeleton;