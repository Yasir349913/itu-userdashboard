"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";
import { Popup } from "@/components/common/PopUp";

/* ============================
   SNOWFLAKE SVG
============================ */
const Snowflake = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
    </svg>
);

/* ============================
   GOOGLE ICON
============================ */
const GoogleIcon = () => (
    <svg viewBox="0 0 24 24" className="w-4 h-4">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
);

/* ============================
   FLOATING LABEL INPUT
============================ */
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
        <div className="relative group">
            <input
                id={id}
                {...props}
                type={isPassword ? (showPassword ? "text" : "password") : props.type}
                onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
                onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
                placeholder=" "
                className={`
          peer w-full bg-transparent border rounded-xl px-4 pt-5 pb-2 text-sm text-primary-navy
          outline-none transition-all duration-300
          ${isPassword ? "pr-10" : ""}
          ${error
                        ? "border-red-400 bg-red-50/40"
                        : focused
                            ? "border-primary bg-primary-light/20 shadow-[0_0_0_3px_rgba(111,147,184,0.15)]"
                            : "border-snow-soft bg-snow/60 hover:border-primary-soft"
                    }
        `}
            />
            <label
                htmlFor={id}
                className={`
          absolute left-4 transition-all duration-200 pointer-events-none select-none
          ${focused || hasValue
                        ? "top-1.5 text-[10px] font-semibold tracking-wider uppercase"
                        : "top-1/2 -translate-y-1/2 text-sm"
                    }
          ${error ? "text-red-400" : focused ? "text-primary" : "text-primary-soft"}
        `}
            >
                {label}
            </label>

            {/* Show/hide toggle for password */}
            {isPassword && (
                <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-primary-soft hover:text-primary transition-colors duration-150 text-xs font-semibold select-none"
                >
                    {showPassword ? "HIDE" : "SHOW"}
                </button>
            )}

            {error && (
                <p className="mt-1 text-[11px] text-red-400 pl-1 flex items-center gap-1">
                    <span>⚠</span> {error}
                </p>
            )}
        </div>
    );
};

/* ============================
   SIGN IN FORM
============================ */
export default function SignInForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { login, googleLogin, isLoading, error, clearError, clearFieldErrors, isAuthenticated, fieldErrors } = useAuthStore();

    const [formValues, setFormValues] = useState({ email: "", password: "" });
    const [localFieldErrors, setLocalFieldErrors] = useState<Record<string, string>>({});
    const [mounted, setMounted] = useState(false);
    const [popupOpen, setPopupOpen] = useState(false);
    const [popupType, setPopupType] = useState<"success" | "error" | "info">("error");
    const [popupMessage, setPopupMessage] = useState("");

    useEffect(() => { setMounted(true); }, []);

    // Show error popup when there are field errors (priority)
    useEffect(() => {
        if (Object.keys(fieldErrors).length > 0) {
            const errorList = Object.entries(fieldErrors)
                .map(([field, msg]) => `${field.charAt(0).toUpperCase() + field.slice(1)}: ${msg}`)
                .join("\n");
            setPopupMessage(errorList);
            setPopupType("error");
            setPopupOpen(true);
        }
    }, [fieldErrors]);

    // Show error popup for general errors ONLY if no field errors
    useEffect(() => {
        if (error && Object.keys(fieldErrors).length === 0) {
            setPopupMessage(error);
            setPopupType("error");
            setPopupOpen(true);
        }
    }, [error, fieldErrors]);

    // Handle Google OAuth callback code
    useEffect(() => {
        const code = searchParams.get("code");
        if (code) {
            googleLogin(code).then(() => {
                router.replace("/dashboard");
            });
        }
    }, [searchParams]);

    // Redirect when authenticated
    useEffect(() => {
        if (isAuthenticated) router.push("/dashboard");
    }, [isAuthenticated]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormValues((prev) => ({ ...prev, [name]: value }));
        if (localFieldErrors[name] || fieldErrors[name]) {
            setLocalFieldErrors((prev) => ({ ...prev, [name]: "" }));
        }
        if (error) clearError();
    };

    const validate = () => {
        const errors: Record<string, string> = {};
        if (!formValues.email.trim()) errors.email = "Email is required";
        else if (!/\S+@\S+\.\S+/.test(formValues.email)) errors.email = "Invalid email";
        if (!formValues.password) errors.password = "Password is required";
        return errors;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const errors = validate();
        if (Object.keys(errors).length) { setLocalFieldErrors(errors); return; }
        await login(formValues.email, formValues.password);
    };

    const handleGoogleLogin = () => {
        // Redirect to your Google OAuth initiation endpoint
        const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!;
        const REDIRECT_URI = `${window.location.origin}/signin`;
        const scope = "openid email profile";
        const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${GOOGLE_CLIENT_ID}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&response_type=code&scope=${encodeURIComponent(scope)}&access_type=offline&prompt=consent`;
        window.location.href = url;
    };

    return (
        <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-linear-to-br from-[#1E2F44] via-[#2A4160] to-[#3F5F7F]">



            {/* ── Card ── */}
            <div
                className={`relative z-10 w-full max-w-sm mx-4 rounded-3xl overflow-hidden transition-all duration-700 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
                style={{
                    background: "rgba(244, 247, 250, 0.92)",
                    backdropFilter: "blur(24px)",
                    boxShadow: "0 32px 80px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.6)",
                    border: "1px solid rgba(255,255,255,0.4)",
                }}
            >
                {/* Top frost bar */}
                <div className="h-1.5 w-full bg-linear-to-r from-[#A9C7E3] via-[#6F93B8] to-[#3F5F7F]" />

                <div className="px-8 py-9">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-linear-to-br from-primary to-primary-light mb-3 shadow-lg shadow-primary/30">
                            <Snowflake className="w-6 h-6 text-primary-navy" />
                        </div>
                        <h1
                            className="text-2xl font-bold text-primary-navy"
                            style={{ fontFamily: "'Georgia', 'Times New Roman', serif", letterSpacing: "-0.02em" }}
                        >
                            Welcome back
                        </h1>
                        <p className="text-xs text-primary-soft mt-1.5 tracking-wide">
                            Sign in to continue your session
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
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

                        {/* Forgot password */}
                        <div className="flex justify-end -mt-1">
                            <Link
                                href="/forgot-password"
                                className="text-xs text-primary hover:text-primary-dark font-medium transition-colors duration-150 hover:underline underline-offset-2"
                            >
                                Forgot password?
                            </Link>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3 rounded-xl text-sm font-semibold text-white tracking-wide transition-all duration-200 relative overflow-hidden group disabled:opacity-70 disabled:cursor-not-allowed mt-1"
                            style={{
                                background: "linear-gradient(135deg, #1E2F44 0%, #3F5F7F 50%, #6F93B8 100%)",
                                boxShadow: "0 4px 20px rgba(63, 95, 127, 0.4)",
                            }}
                        >
                            <span className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                            {isLoading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                                    </svg>
                                    Signing in…
                                </span>
                            ) : "Sign In"}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-3 my-5">
                        <div className="flex-1 h-px bg-snow-soft" />
                        <span className="text-[11px] text-primary-soft font-medium tracking-wider uppercase">or</span>
                        <div className="flex-1 h-px bg-snow-soft" />
                    </div>

                    {/* Google */}
                    <button
                        type="button"
                        onClick={handleGoogleLogin}
                        disabled={isLoading}
                        className="w-full py-2.5 rounded-xl text-sm font-medium text-primary-navy border border-snow-soft bg-white hover:bg-snow/80 hover:border-primary-soft hover:shadow-sm transition-all duration-200 flex items-center justify-center gap-2.5 disabled:opacity-60"
                    >
                        <GoogleIcon />
                        Continue with Google
                    </button>

                    {/* Footer */}
                    <p className="text-center text-xs text-primary-soft mt-6">
                        Don&apos;t have an account?{" "}
                        <Link
                            href="/signup"
                            className="text-primary font-semibold hover:text-primary-dark transition-colors duration-150 underline-offset-2 hover:underline"
                        >
                            Create one
                        </Link>
                    </p>
                </div>
            </div>

            {/* Popup for errors */}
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
        </div>
    );
}