"use client";

import UserDashboard from "@/components/dashboardComponents/Dashbaord";
import ViewToggle, { View } from "@/components/dashboardComponents/ViewToggle";
import { useDashboardStore } from "@/store/dashboard.store";
import { useUserStore } from "@/store/user.store";
import { useAuthStore } from "@/store/auth.store";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
    const router = useRouter();

    const [view, setView] = useState<View>("user");

    // Stores
    const fetchUserStats = useDashboardStore((s) => s.fetchUserStats);
    const fetchAdminStats = useDashboardStore((s) => s.fetchAdminStats);
    const fetchProfile = useUserStore((s) => s.fetchProfile);

    const user = useAuthStore((s) => s.user);
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

    const isAdmin = user?.user_type === "admin";

    /* ============================
       AUTH + DATA FETCH
    ============================ */
   useEffect(() => {
    if (!isAuthenticated) { router.replace("/sign-in"); return; }
    if (isAdmin) { router.replace("/admin/dashboard"); return; }
    fetchProfile();
    fetchUserStats();
    // ✅ fetchAdminStats HATA DO — normal user ko nahi chahiye
}, [isAuthenticated, isAdmin, router]); // ✅ router added

    // Stable handler
    const handleViewChange = useCallback((v: View) => {
        setView(v);
    }, []);

    // ⛔ Avoid flicker
    if (!isAuthenticated || isAdmin) return null;

    return (
        <div className="min-h-screen bg-snow p-7">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <p className="text-[10px] font-mono tracking-widest text-primary mb-1">
                        OVERVIEW
                    </p>
                    <h1 className="text-2xl font-bold text-primary-navy">
                        {view === "user" ? "My Dashboard" : "Admin Overview"}
                    </h1>
                </div>

                {/* Toggle (optional enable) */}
                {/* <ViewToggle view={view} onChange={handleViewChange} /> */}
            </div>

            {/* Views */}
            {view === "user" && <UserDashboard />}
            {/* {view === "admin" && <AdminDashboard />} */}
        </div>
    );
}