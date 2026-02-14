"use client";

import ChangePasswordForm from "@/components/profileCompoenets/ChangePasswordForm";
import DangerZone from "@/components/profileCompoenets/DangeZone";
import EditProfileForm from "@/components/profileCompoenets/EditProfileForm";
import ErrorBanner from "@/components/profileCompoenets/ErrorBanner";
import FormSectionSkeleton from "@/components/profileCompoenets/FormSectionSkeleton";
import ProfileHeader from "@/components/profileCompoenets/ProfileHeader";
import ProfileHeaderSkeleton from "@/components/profileCompoenets/ProfileHeaderSkeleton";
import { useUserStore } from "@/store/user.store";
import { useEffect } from "react";

export default function UserProfilePage() {
    // Only stable action ref — never causes a rerender
    const fetchProfile = useUserStore((s) => s.fetchProfile);

    // isLoading + profile for skeleton gate only
    const { isLoading, profile } = useUserStore();

    // Fire once on mount
    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const isInitialLoad = isLoading && !profile;

    return (
        <div className="min-h-screen bg-snow p-7">
            <div className="max-w-2xl mx-auto flex flex-col gap-5">

                {/* Page title */}
                <div className="mb-1">
                    <p className="text-[10px] font-mono tracking-widest text-primary mb-1">
                        ACCOUNT
                    </p>
                    <h1 className="text-2xl font-bold text-primary-navy">Your Profile</h1>
                </div>

                {/* Error banner — reads its own slice, zero prop drilling */}
                <ErrorBanner />

                {/* Profile Header */}
                {isInitialLoad ? (
                    <ProfileHeaderSkeleton />
                ) : (
                    <ProfileHeader />
                )}

                {/* Edit Profile Form */}
                {isInitialLoad ? (
                    <FormSectionSkeleton />
                ) : (
                    <EditProfileForm />
                )}

                {/* Change Password */}
                {isInitialLoad ? (
                    <FormSectionSkeleton />
                ) : (
                    <ChangePasswordForm />
                )}

                {/* Danger Zone — no skeleton needed, always static */}
                {/* {!isInitialLoad && <DangerZone />} */}
            </div>
        </div>
    );
}