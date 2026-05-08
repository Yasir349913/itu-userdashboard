"use client";

import AdminDashboard from "@/components/adminComponents/AdminDashboard";

import { useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";
import { useDashboardStore } from "@/store/dashboard.store";
import { useRouter } from "next/navigation";

export default function AdminDashboardPage() {
    const user = useAuthStore(s => s.user);
    const logout = useAuthStore(s => s.logout);
    const router = useRouter();

    const fetchAdminStats = useDashboardStore(s => s.fetchAdminStats);
    const isLoading = useDashboardStore(s => s.isLoading);

    // ✅ Sirf data fetch karo — routing AdminGuard handle karta hai
    useEffect(() => {
        fetchAdminStats();
    }, [fetchAdminStats]);

    // ✅ AdminGuard already null return karta hai jab tak admin confirm na ho
    // Isliye yahan extra redirect checks ki zarurat NAHI
    if (!user) return null;

    const handleLogout = async () => {
        await logout();
        router.replace("/sign-in");
    };

    return (
        <div className="flex min-h-screen bg-snow">
          
            <div className="flex-1 p-7">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <p className="text-[10px] font-mono tracking-widest text-primary mb-1">ADMIN PANEL</p>
                        <h1 className="text-2xl font-bold text-primary-navy">Admin Dashboard</h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-[11px] font-mono text-primary-soft">{user.email}</span>
                        <button
                            onClick={handleLogout}
                            className="text-[11px] font-semibold font-mono px-3 py-1.5 rounded-full bg-snow-soft text-primary-navy hover:bg-red-50 hover:text-red-600 transition-colors"
                        >
                            Logout
                        </button>
                    </div>
                </div>
                <AdminDashboard isLoading={isLoading} />
            </div>
        </div>
    );
}