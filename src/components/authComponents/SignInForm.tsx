"use client";

// src/components/authComponents/SignInForm.tsx
//
// Changes from original:
//   1. _hasHydrated use kiya (mounted nahi) — premature redirect fix
//   2. After login: admin → /admin/dashboard, user → /dashboard
//   3. Google login ke baad bhi same logic

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";
import { Popup } from "@/components/common/PopUp";
import { useGoogleSignIn } from "@/hooks/useGoogleSignIn";

const LogoMark = () => (
    <div
        style={{
            width: "40px",
            height: "40px",
            borderRadius: "8px",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
        }}
    >
        <Image
            src="/logo.png"
            alt="Taakra Logo"
            width={40}
            height={40}
            className="object-contain"
        />
    </div>
);

const GoogleIcon = () => (
    <svg viewBox="0 0 24 24" width="18" height="18">
        <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            fill="#4285F4"
        />
        <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
        />
        <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            fill="#FBBC05"
        />
        <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            fill="#EA4335"
        />
    </svg>
);

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
}

const FloatingInput = ({ label, error, id, ...props }: InputProps) => {
    const [focused, setFocused] = useState(false);
    const hasValue = Boolean(props.value);
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = props.type === "password";

    return (
        <div className="relative">
            <input
                id={id}
                {...props}
                type={isPassword ? (showPassword ? "text" : "password") : props.type}
                onFocus={(e) => {
                    setFocused(true);
                    props.onFocus?.(e);
                }}
                onBlur={(e) => {
                    setFocused(false);
                    props.onBlur?.(e);
                }}
                placeholder=" "
                style={{
                    width: "100%",
                    background: focused ? "#FAFAFA" : "#F5F5F5",
                    border: error
                        ? "1.5px solid #DC2626"
                        : focused
                        ? "1.5px solid #A9C7E3"
                        : "1.5px solid #E5E5E5",
                    borderRadius: "10px",
                    padding: "22px 16px 8px",
                    fontSize: "14px",
                    color: "#111111",
                    outline: "none",
                    transition: "all 0.2s ease",
                    boxShadow: focused ? "0 0 0 3px rgba(169,199,227,0.18)" : "none",
                    paddingRight: isPassword ? "52px" : "16px",
                }}
            />
            <label
                htmlFor={id}
                style={{
                    position: "absolute",
                    left: "16px",
                    pointerEvents: "none",
                    transition: "all 0.18s ease",
                    ...(focused || hasValue
                        ? {
                              top: "7px",
                              fontSize: "10px",
                              fontWeight: 600,
                              letterSpacing: "0.07em",
                              textTransform: "uppercase" as const,
                              color: error ? "#DC2626" : focused ? "#5A8AB0" : "#999",
                          }
                        : {
                              top: "50%",
                              transform: "translateY(-50%)",
                              fontSize: "13.5px",
                              color: "#999",
                          }),
                }}
            >
                {label}
            </label>
            {isPassword && (
                <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPassword((v) => !v)}
                    style={{
                        position: "absolute",
                        right: "14px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        fontSize: "10px",
                        fontWeight: 700,
                        letterSpacing: "0.1em",
                        color: "#999",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        padding: "4px",
                        transition: "color 0.15s",
                    }}
                    onMouseEnter={(e) =>
                        ((e.currentTarget as HTMLButtonElement).style.color = "#111")
                    }
                    onMouseLeave={(e) =>
                        ((e.currentTarget as HTMLButtonElement).style.color = "#999")
                    }
                >
                    {showPassword ? "HIDE" : "SHOW"}
                </button>
            )}
            {error && (
                <p
                    style={{
                        margin: "5px 0 0 2px",
                        fontSize: "11px",
                        color: "#DC2626",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                    }}
                >
                    <span>⚠</span> {error}
                </p>
            )}
        </div>
    );
};

// Helper: redirect based on user type
function getRedirectPath(userType: string) {
    return userType === "admin" ? "/admin/dashboard" : "/dashboard";
}

export default function SignInForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const {
        login,
        isLoading,
        error,
        clearError,
        clearFieldErrors,
        isAuthenticated,
        user,
        fieldErrors,
        _hasHydrated,
    } = useAuthStore();

    const [formValues, setFormValues] = useState({ email: "", password: "" });
    const [localFieldErrors, setLocalFieldErrors] = useState<
        Record<string, string>
    >({});
    const [mounted, setMounted] = useState(false);
    const [popupOpen, setPopupOpen] = useState(false);
    const [popupType, setPopupType] = useState<"success" | "error" | "info">(
        "error"
    );
    const [popupMessage, setPopupMessage] = useState("");

    useEffect(() => {
        setTimeout(() => setMounted(true), 40);
    }, []);

    useEffect(() => {
        if (Object.keys(fieldErrors).length > 0) {
            const errorList = Object.entries(fieldErrors)
                .map(
                    ([f, m]) => `${f.charAt(0).toUpperCase() + f.slice(1)}: ${m}`
                )
                .join("\n");
            setPopupMessage(errorList);
            setPopupType("error");
            setPopupOpen(true);
        }
    }, [fieldErrors]);

    useEffect(() => {
        if (error && Object.keys(fieldErrors).length === 0) {
            setPopupMessage(error);
            setPopupType("error");
            setPopupOpen(true);
        }
    }, [error, fieldErrors]);

    useEffect(() => {
        const err = searchParams.get("error");
        if (err) {
            setPopupMessage(`Google authentication error: ${err}`);
            setPopupType("error");
            setPopupOpen(true);
        }
    }, [searchParams]);

    // Google login success
    useGoogleSignIn({
        onSuccess: () => {
            const loggedUser = useAuthStore.getState().user;
            if (loggedUser) {
                router.replace(getRedirectPath(loggedUser.user_type));
            }
        },
        onError: (err) => {
            setPopupMessage(err);
            setPopupType("error");
            setPopupOpen(true);
        },
    });

    // ✅ _hasHydrated use karo (mounted nahi)
    // localStorage load hone ke baad hi redirect karo
    useEffect(() => {
        if (!_hasHydrated) return;
        if (!isAuthenticated || !user) return;
        router.replace(getRedirectPath(user.user_type));
    }, [_hasHydrated, isAuthenticated, user, router]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormValues((prev) => ({ ...prev, [name]: value }));
        if (localFieldErrors[name] || fieldErrors[name])
            setLocalFieldErrors((prev) => ({ ...prev, [name]: "" }));
        if (error) clearError();
    };

    const validate = () => {
        const errors: Record<string, string> = {};
        if (!formValues.email.trim()) errors.email = "Email is required";
        else if (!/\S+@\S+\.\S+/.test(formValues.email))
            errors.email = "Invalid email";
        if (!formValues.password) errors.password = "Password is required";
        return errors;
    };

   const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length) {
        setLocalFieldErrors(errors);
        return;
    }

    await login(formValues.email, formValues.password);

    // ✅ Edge case: Admin ne sign-in form use kiya
    const state = useAuthStore.getState();
    if (state.isAuthenticated && state.user?.user_type === "admin") {
        await state.logout();
        setPopupMessage("Admin accounts must use the Admin Portal. Redirecting...");
        setPopupType("info");
        setPopupOpen(true);
        setTimeout(() => {
            router.replace("/admin/login");
        }, 2000);
        return;
    }
    // Normal user — redirect useEffect handle karega
};
    return (
        <div
            style={{
                minHeight: "100vh",
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#FFFFFF",
                fontFamily: "'DM Sans', 'Helvetica Neue', Arial, sans-serif",
                position: "relative",
                overflow: "hidden",
            }}
        >
            <div
                style={{
                    position: "absolute",
                    top: "-120px",
                    right: "-120px",
                    width: "480px",
                    height: "480px",
                    borderRadius: "50%",
                    background:
                        "radial-gradient(circle, #CFE6F7 0%, transparent 70%)",
                    opacity: 0.45,
                    pointerEvents: "none",
                }}
            />
            <div
                style={{
                    position: "absolute",
                    bottom: "-80px",
                    left: "-80px",
                    width: "320px",
                    height: "320px",
                    borderRadius: "50%",
                    background:
                        "radial-gradient(circle, #A9C7E3 0%, transparent 70%)",
                    opacity: 0.22,
                    pointerEvents: "none",
                }}
            />

            <div
                style={{
                    position: "relative",
                    zIndex: 10,
                    width: "100%",
                    maxWidth: "400px",
                    margin: "0 16px",
                    background: "#FFFFFF",
                    borderRadius: "16px",
                    border: "1px solid #E8E8E8",
                    boxShadow:
                        "0 2px 8px rgba(0,0,0,0.06), 0 16px 48px rgba(0,0,0,0.07)",
                    opacity: mounted ? 1 : 0,
                    transform: mounted ? "translateY(0)" : "translateY(12px)",
                    transition: "opacity 0.5s ease, transform 0.5s ease",
                    overflow: "hidden",
                }}
            >
                <div
                    style={{
                        height: "3px",
                        background:
                            "linear-gradient(90deg, #CFE6F7, #A9C7E3, #7AAECB)",
                    }}
                />
                <div style={{ padding: "40px 36px 36px" }}>
                    <div style={{ marginBottom: "32px" }}>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "12px",
                                marginBottom: "20px",
                            }}
                        >
                            <LogoMark />
                            <span
                                style={{
                                    fontSize: "16px",
                                    fontWeight: 700,
                                    color: "#111",
                                    letterSpacing: "-0.01em",
                                }}
                            >
                                TAAKRA
                            </span>
                        </div>
                        <h1
                            style={{
                                fontSize: "22px",
                                fontWeight: 700,
                                color: "#111111",
                                margin: "0 0 6px",
                                letterSpacing: "-0.03em",
                                lineHeight: 1.2,
                            }}
                        >
                            Welcome back
                        </h1>
                        <p
                            style={{
                                fontSize: "13px",
                                color: "#888",
                                margin: 0,
                                lineHeight: 1.5,
                            }}
                        >
                            Sign in to your account to continue
                        </p>
                    </div>

                    {/* Google button */}
                    <button
                        type="button"
                        onClick={() =>
                            document
                                .querySelector<HTMLElement>(
                                    "#googleSignInDiv [role='button']"
                                )
                                ?.click()
                        }
                        style={{
                            width: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "10px",
                            padding: "11px 16px",
                            background: "#FFFFFF",
                            border: "1.5px solid #E0E0E0",
                            borderRadius: "10px",
                            fontSize: "13.5px",
                            fontWeight: 500,
                            color: "#222",
                            cursor: "pointer",
                            marginBottom: "20px",
                            transition: "all 0.18s ease",
                            letterSpacing: "-0.01em",
                        }}
                        onMouseEnter={(e) => {
                            const b = e.currentTarget as HTMLButtonElement;
                            b.style.background = "#FAFAFA";
                            b.style.borderColor = "#C5C5C5";
                            b.style.boxShadow = "0 2px 8px rgba(0,0,0,0.07)";
                        }}
                        onMouseLeave={(e) => {
                            const b = e.currentTarget as HTMLButtonElement;
                            b.style.background = "#FFFFFF";
                            b.style.borderColor = "#E0E0E0";
                            b.style.boxShadow = "none";
                        }}
                    >
                        <GoogleIcon /> Continue with Google
                    </button>
                    <div id="googleSignInDiv" style={{ display: "none" }} />

                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            marginBottom: "20px",
                        }}
                    >
                        <div
                            style={{ flex: 1, height: "1px", background: "#EBEBEB" }}
                        />
                        <span
                            style={{
                                fontSize: "11px",
                                color: "#BBBBBB",
                                fontWeight: 500,
                                letterSpacing: "0.06em",
                                textTransform: "uppercase",
                            }}
                        >
                            or
                        </span>
                        <div
                            style={{ flex: 1, height: "1px", background: "#EBEBEB" }}
                        />
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        style={{ display: "flex", flexDirection: "column", gap: "12px" }}
                    >
                        <FloatingInput
                            id="email"
                            name="email"
                            type="email"
                            label="Email address"
                            value={formValues.email}
                            onChange={handleChange}
                            error={localFieldErrors.email || fieldErrors.email}
                            autoComplete="email"
                        />
                        <FloatingInput
                            id="password"
                            name="password"
                            type="password"
                            label="Password"
                            value={formValues.password}
                            onChange={handleChange}
                            error={localFieldErrors.password || fieldErrors.password}
                            autoComplete="current-password"
                        />
                        <button
                            type="submit"
                            disabled={isLoading}
                            style={{
                                width: "100%",
                                padding: "12px 16px",
                                background: isLoading ? "#333" : "#111111",
                                border: "none",
                                borderRadius: "10px",
                                fontSize: "13.5px",
                                fontWeight: 600,
                                color: "#FFFFFF",
                                cursor: isLoading ? "not-allowed" : "pointer",
                                letterSpacing: "-0.01em",
                                transition: "all 0.18s ease",
                                marginTop: "4px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "8px",
                                opacity: isLoading ? 0.75 : 1,
                            }}
                            onMouseEnter={(e) => {
                                if (!isLoading)
                                    (e.currentTarget as HTMLButtonElement).style.background =
                                        "#222";
                            }}
                            onMouseLeave={(e) => {
                                if (!isLoading)
                                    (e.currentTarget as HTMLButtonElement).style.background =
                                        "#111111";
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
                                "Sign in"
                            )}
                        </button>
                    </form>

                    <p
                        style={{
                            textAlign: "center",
                            fontSize: "12.5px",
                            color: "#999",
                            marginTop: "24px",
                            marginBottom: 0,
                        }}
                    >
                        Don&apos;t have an account?{" "}
                        <Link
                            href="/sign-up"
                            style={{
                                color: "#111",
                                fontWeight: 600,
                                textDecoration: "none",
                                borderBottom: "1px solid #111",
                                paddingBottom: "1px",
                            }}
                        >
                            Create one
                        </Link>
                    </p>
                </div>
            </div>

            <Popup
                open={popupOpen}
                type={popupType}
                title={popupType === "error" ? "Login Error" : "Success"}
                message={popupMessage}
                onClose={() => {
                    setPopupOpen(false);
                    if (popupType === "error") {
                        clearError();
                        clearFieldErrors();
                    }
                }}
                autoClose={popupType === "error" ? 5000 : 3000}
            />

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&display=swap');
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
}
