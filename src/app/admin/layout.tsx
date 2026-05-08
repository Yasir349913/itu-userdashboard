"use client";

// src/app/admin/layout.tsx
//
// IMPORTANT FLOW:
//   - /admin/login  → guard nahi lagega (login page freely accessible hai)
//   - /admin/*      → AdminGuard check karega:
//                     → not logged in           → /admin/login
//                     → logged in, not admin    → /dashboard
//                     → logged in, admin        → show page with sidebar

import { usePathname } from "next/navigation";
import AdminGuard from "@/components/authComponents/AdminGuard";
import AdminSidebar from "@/components/adminComponents/AdminSidebar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    // Login page ko guard se bahar rakhna hai — warna AdminGuard redirect loop banaega
    const isLoginPage = pathname === "/admin/login";

    if (isLoginPage) {
        // Login page — koi guard nahi, koi sidebar nahi
        return <>{children}</>;
    }

    // Baaki sab admin pages — guard + sidebar
    return (
        <AdminGuard>
            <div className="flex min-h-screen bg-gray-50">
                <AdminSidebar />
                <main className="flex-1 overflow-auto">
                    {children}
                </main>
            </div>
        </AdminGuard>
    );
}
