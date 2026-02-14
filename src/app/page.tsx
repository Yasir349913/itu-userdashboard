"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      if (isAuthenticated && user) {
        // If user is authenticated, redirect to dashboard
        router.push("/dashboard");
      } else {
        // If user is not authenticated, redirect to sign-in
        router.push("/sign-in");
      }
    }
  }, [mounted, isAuthenticated, user, router]);

  // Show loading spinner while checking authentication
  return (
    <div className="min-h-screen bg-[rgb(var(--background))] flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[rgb(var(--primary))] mx-auto"></div>
        <p className="mt-4 text-[rgb(var(--text-muted))]">Loading...</p>
      </div>
    </div>
  );
}