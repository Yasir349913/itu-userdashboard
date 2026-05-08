"use client";

// src/app/(dashboard)/layout.tsx
//
// FLOW:
//   1. _hasHydrated false  → loading screen (wait for localStorage)
//   2. Not authenticated   → /sign-in redirect
//   3. user_type === admin → /admin/dashboard redirect (admin yahan nahi aana chahiye)
//   4. Normal user ✅      → sidebar + header + children

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/SideBar";
import { useAuthStore } from "@/store/auth.store";
import { useUIStore } from "@/store/sidebar.store";
import { connectSocket } from "@/lib/socket";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const { sidebarOpen, setSidebarOpen } = useUIStore();
    const { isAuthenticated, user, clearAuth, _hasHydrated } = useAuthStore();

    // ✅ _hasHydrated use karo — mounted state ki zaroorat nahi
    // _hasHydrated = true means localStorage se data load ho gaya

    // Auth check — _hasHydrated ke baad hi karo
    useEffect(() => {
        if (!_hasHydrated) return; // wait karo

        if (!isAuthenticated || !user) {
            // Not logged in → sign-in pe bhejo
            router.replace("/sign-in");
            return;
        }

        if (user.user_type === "admin") {
            // Admin ne user dashboard visit kiya → admin dashboard pe bhejo
            router.replace("/admin/dashboard");
        }
    }, [_hasHydrated, isAuthenticated, user, router]);

    // Socket connect karo jab authenticated ho
    useEffect(() => {
        if (_hasHydrated && isAuthenticated && user && user.user_type !== "admin") {
            connectSocket();
        }
    }, [_hasHydrated, isAuthenticated, user]);

    // Agar doosre tab mein logout ho — is tab mein bhi handle karo
    useEffect(() => {
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === "auth-storage" && e.newValue === null) {
                clearAuth();
                router.replace("/sign-in");
            }
        };
        window.addEventListener("storage", handleStorageChange);
        return () => window.removeEventListener("storage", handleStorageChange);
    }, [clearAuth, router]);

    // Loading state — store hydrate hone tak
    if (!_hasHydrated) {
        return (
            <div className="min-h-screen bg-[rgb(var(--background))] flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[rgb(var(--primary))] mx-auto" />
                    <p className="mt-4 text-[rgb(var(--text-muted))]">Loading…</p>
                </div>
            </div>
        );
    }

    // Redirect ho raha hai — blank dikhao
    if (!isAuthenticated || !user || user.user_type === "admin") {
        return (
            <div className="min-h-screen bg-[rgb(var(--background))] flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[rgb(var(--primary))] mx-auto" />
                    <p className="mt-4 text-[rgb(var(--text-muted))]">Redirecting…</p>
                </div>
            </div>
        );
    }

    // ✅ Normal user confirmed — dashboard render karo
    return (
        <div className="min-h-screen bg-[rgb(var(--background))]">
            <Sidebar />

            <div className="transition-all duration-300 ease-in-out xl:ml-64">
                <Header />
                <main className="h-[calc(100vh-64px)] overflow-y-auto hide-scrollbar px-4 sm:px-6 lg:px-8 py-8">
                    <div className="max-w-full">{children}</div>
                </main>
            </div>

            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-30 xl:hidden transition-opacity duration-300"
                    onClick={() => setSidebarOpen(false)}
                />
            )}
        </div>
    );
}
