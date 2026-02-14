import { useUserStore } from "@/store/user.store";
import { memo, useCallback, useRef, useMemo } from "react";
import { getImageUrl } from "@/lib/utils";

// Stable date formatter — created once at module level
const dateFormatter = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
});

const ProfileHeader = memo(function ProfileHeader() {
    const { profile, isLoading, updateProfile } = useUserStore();

    const fileInputRef = useRef<HTMLInputElement>(null);

    const memberSince = useMemo(
        () => (profile?.createdAt ? dateFormatter.format(new Date(profile.createdAt)) : ""),
        [profile?.createdAt],
    );

    const initials = useMemo(
        () =>
            profile?.fullName
                ? profile.fullName
                    .split(" ")
                    .map((n: string) => n[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2)
                : "?",
        [profile?.fullName],
    );

    const handleAvatarClick = useCallback(() => {
        fileInputRef.current?.click();
    }, []);

    const handleFileChange = useCallback(
        async (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (!file) return;

            const formData = new FormData();
            formData.append("profileImage", file);
            await updateProfile(formData);

            // Reset so same file can be re-selected
            e.target.value = "";
        },
        [updateProfile],
    );

    if (!profile) return null;

    return (
        <div className="bg-white rounded-2xl border border-snow-soft shadow-sm overflow-hidden">
            {/* Banner gradient */}
            <div className="h-28 bg-linear-to-br from-primary-navy via-primary-dark to-primary relative">
                {/* Subtle pattern overlay */}
                <div
                    className="absolute inset-0 opacity-10"
                    style={{
                        backgroundImage:
                            "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
                        backgroundSize: "24px 24px",
                    }}
                />
            </div>

            <div className="px-6 pb-6">
                {/* Avatar row */}
                <div className="flex items-end justify-between -mt-10 mb-5">
                    {/* Avatar */}
                    <div className="relative group">
                        <div className="w-20 h-20 rounded-2xl border-4 border-white shadow-md overflow-hidden bg-primary-light flex items-center justify-center">
                            {profile.profileImage ? (
                                <img
                                    src={getImageUrl(profile.profileImage)}
                                    alt={profile.fullName}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                        // Fallback to initials if image fails to load
                                        e.currentTarget.style.display = 'none';
                                    }}
                                />
                            ) : (
                                <span className="text-xl font-bold text-primary-dark">
                                    {initials}
                                </span>
                            )}
                        </div>

                        {/* Upload overlay */}
                        <button
                            onClick={handleAvatarClick}
                            disabled={isLoading}
                            className="absolute inset-0 rounded-2xl bg-primary-navy/0 group-hover:bg-primary-navy/50 flex items-center justify-center transition-all duration-200 disabled:cursor-not-allowed"
                            aria-label="Change profile photo"
                        >
                            <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity text-lg">
                                📷
                            </span>
                        </button>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={handleFileChange}
                        />
                    </div>

                    {/* Auth provider badge */}
                    <div className="mb-2">
                        {profile.authProvider === "google" ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-snow border border-snow-soft text-xs font-semibold text-primary-dark">
                                <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
                                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                </svg>
                                Google
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-light border border-primary-soft/40 text-xs font-semibold text-primary-dark">
                                🔒 Local
                            </span>
                        )}
                    </div>
                </div>

                {/* Name + meta */}
                <div className="flex flex-col gap-1">
                    <h2 className="text-xl font-bold text-primary-navy tracking-tight">
                        {profile.fullName}
                    </h2>
                    <p className="text-sm text-primary">{profile.email}</p>
                    <div className="flex items-center gap-4 mt-1">
                        <span className="text-xs text-primary-soft font-mono">
                            Member since {memberSince}
                        </span>
                        <span className="text-xs text-primary-soft">·</span>
                        <span className="text-xs font-mono text-primary-soft truncate max-w-45">
                            ID: {profile._id}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
});

export default ProfileHeader;