"use client";

// src/components/authComponents/AdminGuard.tsx
//
// FLOW:
//   1. _hasHydrated false   → null return (blank, no flash) — wait karo
//   2. Not authenticated    → /admin/login redirect
//   3. user_type !== admin  → /dashboard redirect (normal user wapis)
//   4. Admin confirmed      → children render karo

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";

export default function AdminGuard({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const user = useAuthStore((s) => s.user);
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    const hasHydrated = useAuthStore((s) => s._hasHydrated);

    useEffect(() => {
        if (!hasHydrated) return; // localStorage abhi load nahi hua — wait

        if (!isAuthenticated || !user) {
            // Logged out ya fresh visit — admin login pe bhejo
            router.replace("/admin/login");
            return;
        }

        if (user.user_type !== "admin") {
            // Normal user ne /admin/* visit kiya — user dashboard pe bhejo
            router.replace("/dashboard");
        }
    }, [hasHydrated, isAuthenticated, user, router]);

    // Store hydrate hone tak kuch mat dikhao — no flash
    if (!hasHydrated) return null;

    // Check fail — redirect ho raha hai, kuch mat dikhao
    if (!isAuthenticated || !user || user.user_type !== "admin") return null;

    // ✅ Admin confirmed — render karo
    return <>{children}</>;
}
