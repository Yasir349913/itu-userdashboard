"use client";

import UserDashboard from "@/components/dashboardComponents/Dashbaord";
import ViewToggle, { View } from "@/components/dashboardComponents/ViewToggle";
import { useDashboardStore } from "@/store/dashboard.store";
import { useUserStore } from "@/store/user.store";
import { useState, useEffect, useCallback } from "react";


export default function DashboardPage() {
    const [view, setView] = useState<View>("user");

    // Pull only stable action references — these never change,
    // so this selector never triggers a rerender
    const fetchUserStats = useDashboardStore((s) => s.fetchUserStats);
    const fetchAdminStats = useDashboardStore((s) => s.fetchAdminStats);
    const fetchProfile = useUserStore((s) => s.fetchProfile);

    // Fire once on mount
    useEffect(() => {
        fetchProfile();
        fetchUserStats();
        fetchAdminStats();
    }, [fetchProfile, fetchUserStats, fetchAdminStats]);

    // Stable callback — never recreated
    const handleViewChange = useCallback((v: View) => setView(v), []);

    return (
        <div className="min-h-screen bg-snow p-7">
            {/* Page heading row */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <p className="text-[10px] font-mono tracking-widest text-primary mb-1">
                        OVERVIEW
                    </p>
                    <h1 className="text-2xl font-bold text-primary-navy">
                        {view === "user" ? "My Dashboard" : "Admin Overview"}
                    </h1>
                </div>

                {/* <ViewToggle view={view} onChange={handleViewChange} /> */}
            </div>

            {/* Each view is its own memoized subtree */}
            {view === "user" && <UserDashboard />}
            {/* {view === "admin" && <AdminDashboard />} */}
        </div>
    );
}