"use client";

// src/app/admin/login/page.tsx
//
// FLOW:
//   1. _hasHydrated check — localStorage load hone ka wait karo
//   2. Already admin logged in → /admin/dashboard redirect
//   3. Already normal user logged in → /dashboard redirect (admin portal nahi)
//   4. Form submit → adminLogin() call karo
//   5. adminLogin internally check karta hai user_type === "admin"
//      → non-admin? API se success milta hai lekin AdminAuthApi throw karta hai
//      → admin? store mein save, redirect to /admin/dashboard

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";

export default function AdminLoginPage() {
    const router = useRouter();
    const {
        adminLogin,
        isLoading,
        error,
        clearError,
        isAuthenticated,
        user,
        _hasHydrated,
    } = useAuthStore();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [mounted, setMounted] = useState(false);

    // Card animation
    useEffect(() => {
        setTimeout(() => setMounted(true), 40);
    }, []);

    // ✅ Redirect logic — _hasHydrated ke baad hi check karo
    useEffect(() => {
        if (!_hasHydrated) return; // wait for localStorage to load

        if (isAuthenticated && user) {
            if (user.user_type === "admin") {
                // Admin already logged in → admin dashboard
                router.replace("/admin/dashboard");
            } else {
                // Normal user ne admin/login visit kiya → user dashboard
                router.replace("/dashboard");
            }
        }
    }, [_hasHydrated, isAuthenticated, user, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email.trim() || !password) return;
        clearError();

        await adminLogin(email.trim(), password);

        // adminLogin ke baad manually state check karo
        // (useEffect bhi fire hoga, but ye faster hai)
        const state = useAuthStore.getState();
        if (state.isAuthenticated && state.user?.user_type === "admin") {
            router.replace("/admin/dashboard");
        }
        // Agar non-admin ne login kiya — adminLogin store mein error set karta hai
        // "Access denied. This portal is for administrators only."
        // Error UI mein show hoga
    };

    return (
        <div
            style={{
                minHeight: "100vh",
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#F8FAFC",
                fontFamily: "'DM Sans', 'Helvetica Neue', Arial, sans-serif",
                position: "relative",
                overflow: "hidden",
            }}
        >
            {/* Background accents */}
            <div
                style={{
                    position: "absolute",
                    top: "-100px",
                    right: "-100px",
                    width: "400px",
                    height: "400px",
                    borderRadius: "50%",
                    background: "radial-gradient(circle, #1e3a5f22 0%, transparent 70%)",
                    pointerEvents: "none",
                }}
            />
            <div
                style={{
                    position: "absolute",
                    bottom: "-60px",
                    left: "-60px",
                    width: "300px",
                    height: "300px",
                    borderRadius: "50%",
                    background: "radial-gradient(circle, #A9C7E322 0%, transparent 70%)",
                    pointerEvents: "none",
                }}
            />

            {/* Card */}
            <div
                style={{
                    position: "relative",
                    zIndex: 10,
                    width: "100%",
                    maxWidth: "380px",
                    margin: "0 16px",
                    background: "#FFFFFF",
                    borderRadius: "16px",
                    border: "1px solid #E2E8F0",
                    boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
                    opacity: mounted ? 1 : 0,
                    transform: mounted ? "translateY(0)" : "translateY(12px)",
                    transition: "opacity 0.4s ease, transform 0.4s ease",
                    overflow: "hidden",
                }}
            >
                {/* Top gradient accent */}
                <div
                    style={{
                        height: "3px",
                        background: "linear-gradient(90deg, #1e3a5f, #2d6a9f, #A9C7E3)",
                    }}
                />

                <div style={{ padding: "36px 32px 32px" }}>
                    {/* Header */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            marginBottom: "28px",
                        }}
                    >
                        <div
                            style={{
                                width: "36px",
                                height: "36px",
                                borderRadius: "8px",
                                overflow: "hidden",
                            }}
                        >
                            <Image
                                src="/logo.png"
                                alt="Logo"
                                width={36}
                                height={36}
                                className="object-contain"
                            />
                        </div>
                        <div>
                            <p
                                style={{
                                    fontSize: "11px",
                                    fontWeight: 700,
                                    color: "#64748b",
                                    letterSpacing: "0.1em",
                                    margin: 0,
                                    textTransform: "uppercase",
                                }}
                            >
                                Admin Portal
                            </p>
                            <p
                                style={{
                                    fontSize: "15px",
                                    fontWeight: 700,
                                    color: "#0f172a",
                                    margin: 0,
                                    letterSpacing: "-0.02em",
                                }}
                            >
                                Sign in
                            </p>
                        </div>
                    </div>

                    {/* Error banner */}
                    {error && (
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                padding: "10px 12px",
                                background: "#FEF2F2",
                                border: "1px solid #FECACA",
                                borderRadius: "8px",
                                marginBottom: "16px",
                            }}
                        >
                            <span style={{ fontSize: "13px", color: "#DC2626", flex: 1 }}>
                                ⚠ {error}
                            </span>
                            <button
                                onClick={clearError}
                                style={{
                                    color: "#DC2626",
                                    background: "none",
                                    border: "none",
                                    cursor: "pointer",
                                    fontSize: "16px",
                                    lineHeight: 1,
                                }}
                            >
                                ×
                            </button>
                        </div>
                    )}

                    {/* Form — only email + password, NO Google, NO signup */}
                    <form
                        onSubmit={handleSubmit}
                        style={{ display: "flex", flexDirection: "column", gap: "12px" }}
                    >
                        {/* Email */}
                        <div style={{ position: "relative" }}>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Admin email"
                                required
                                autoComplete="email"
                                style={{
                                    width: "100%",
                                    padding: "12px 14px",
                                    background: "#F8FAFC",
                                    border: "1.5px solid #E2E8F0",
                                    borderRadius: "10px",
                                    fontSize: "14px",
                                    color: "#0f172a",
                                    outline: "none",
                                    boxSizing: "border-box",
                                    transition: "border 0.2s",
                                }}
                                onFocus={(e) =>
                                    (e.target.style.borderColor = "#2d6a9f")
                                }
                                onBlur={(e) =>
                                    (e.target.style.borderColor = "#E2E8F0")
                                }
                            />
                        </div>

                        {/* Password */}
                        <div style={{ position: "relative" }}>
                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Password"
                                required
                                autoComplete="current-password"
                                style={{
                                    width: "100%",
                                    padding: "12px 44px 12px 14px",
                                    background: "#F8FAFC",
                                    border: "1.5px solid #E2E8F0",
                                    borderRadius: "10px",
                                    fontSize: "14px",
                                    color: "#0f172a",
                                    outline: "none",
                                    boxSizing: "border-box",
                                    transition: "border 0.2s",
                                }}
                                onFocus={(e) =>
                                    (e.target.style.borderColor = "#2d6a9f")
                                }
                                onBlur={(e) =>
                                    (e.target.style.borderColor = "#E2E8F0")
                                }
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                style={{
                                    position: "absolute",
                                    right: "12px",
                                    top: "50%",
                                    transform: "translateY(-50%)",
                                    background: "none",
                                    border: "none",
                                    cursor: "pointer",
                                    fontSize: "10px",
                                    fontWeight: 700,
                                    color: "#94a3b8",
                                    letterSpacing: "0.08em",
                                }}
                            >
                                {showPassword ? "HIDE" : "SHOW"}
                            </button>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            style={{
                                width: "100%",
                                padding: "12px",
                                marginTop: "4px",
                                background: isLoading ? "#475569" : "#1e3a5f",
                                border: "none",
                                borderRadius: "10px",
                                fontSize: "14px",
                                fontWeight: 600,
                                color: "#FFFFFF",
                                cursor: isLoading ? "not-allowed" : "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "8px",
                                opacity: isLoading ? 0.8 : 1,
                                transition: "all 0.2s",
                            }}
                            onMouseEnter={(e) => {
                                if (!isLoading)
                                    (
                                        e.currentTarget as HTMLButtonElement
                                    ).style.background = "#2d4e7a";
                            }}
                            onMouseLeave={(e) => {
                                if (!isLoading)
                                    (
                                        e.currentTarget as HTMLButtonElement
                                    ).style.background = "#1e3a5f";
                            }}
                        >
                            {isLoading ? (
                                <>
                                    <svg
                                        style={{
                                            animation: "spin 1s linear infinite",
                                            width: "14px",
                                            height: "14px",
                                        }}
                                        viewBox="0 0 24 24"
                                        fill="none"
                                    >
                                        <circle
                                            cx="12"
                                            cy="12"
                                            r="10"
                                            stroke="rgba(255,255,255,0.3)"
                                            strokeWidth="3.5"
                                        />
                                        <path
                                            d="M12 2a10 10 0 0 1 10 10"
                                            stroke="#fff"
                                            strokeWidth="3.5"
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                    Signing in…
                                </>
                            ) : (
                                "Sign in to Admin Panel"
                            )}
                        </button>
                    </form>

                    {/* Footer note — NO signup link */}
                    <p
                        style={{
                            textAlign: "center",
                            fontSize: "11px",
                            color: "#94a3b8",
                            marginTop: "20px",
                            marginBottom: 0,
                        }}
                    >
                        🔒 Restricted access — admins only
                    </p>
                </div>
            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
}
