"use client";

// src/app/(auth)/sign-in/page.tsx
//
// FLOW:
//   1. _hasHydrated false  → wait (no premature redirect)
//   2. Normal user logged in   → /dashboard
//   3. Admin user logged in    → /admin/dashboard (admin ne user login pe aaya)
//   4. Not logged in       → show form

import React, { Suspense } from "react";
import { useRouter } from "next/navigation";
import SignInForm from "@/components/authComponents/SignInForm";
import { useAuthStore } from "@/store/auth.store";
import { useEffect } from "react";

// Page wrapper with Suspense for useSearchParams in SignInForm
export default function SignInPage() {
    return (
        <Suspense
            fallback={
                <div className="flex items-center justify-center w-full h-screen">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto" />
                </div>
            }
        >
            <SignInPageInner />
        </Suspense>
    );
}

function SignInPageInner() {
    const router = useRouter();
    const { isAuthenticated, user, _hasHydrated } = useAuthStore();

    useEffect(() => {
        if (!_hasHydrated) return; // wait for localStorage

        if (isAuthenticated && user) {
            // Admin → admin dashboard
            // Normal user → user dashboard
            router.replace(
                user.user_type === "admin" ? "/admin/dashboard" : "/dashboard"
            );
        }
    }, [_hasHydrated, isAuthenticated, user, router]);

    // Hydrate nahi hua ya redirect ho raha hai
    if (!_hasHydrated || (isAuthenticated && user)) {
        return (
            <div className="relative p-6 bg-white z-1 sm:p-0">
                <div className="relative flex flex-col justify-center items-center w-full h-screen">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto" />
                        <p className="mt-4 text-gray-500">
                            {isAuthenticated ? "Redirecting…" : "Loading…"}
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // Not logged in — show form
    return (
        <div className="relative p-6 bg-white z-1 sm:p-0">
            <div className="relative flex flex-col justify-center w-full h-screen lg:flex-row sm:p-0">
                <SignInForm />
            </div>
        </div>
    );
}
