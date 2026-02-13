"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
   ANIMATED INPUT
============================ */
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
}

const FloatingInput = ({ label, error, id, ...props }: InputProps) => {
    const [focused, setFocused] = useState(false);
    const hasValue = Boolean(props.value);

    return (
        <div className="relative group">
            <input
                id={id}
                {...props}
                onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
                onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
                placeholder=" "
                className={`
          peer w-full bg-transparent border rounded-xl px-4 pt-5 pb-2 text-sm text-primary-navy
          outline-none transition-all duration-300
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

        </div>
    );
};

/* ============================
   SIGN UP FORM
============================ */
export default function SignUpForm() {
    const router = useRouter();
    const { register, isLoading, error, clearError, clearFieldErrors, fieldErrors, isAuthenticated } = useAuthStore();

    const [formValues, setFormValues] = useState({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
    });
    const [profileImage, setProfileImage] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [localFieldErrors, setLocalFieldErrors] = useState<Record<string, string>>({});
    const [popupOpen, setPopupOpen] = useState(false);
    const [popupType, setPopupType] = useState<"success" | "error" | "info">("error");
    const [popupMessage, setPopupMessage] = useState("");
    const fileRef = useRef<HTMLInputElement>(null);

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

    // Redirect on successful registration
    useEffect(() => {
        if (isAuthenticated) {
            setPopupMessage("Registration successful! Redirecting...");
            setPopupType("success");
            setPopupOpen(true);
            setTimeout(() => {
                router.push("/dashboard");
            }, 2000);
        }
    }, [isAuthenticated]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormValues((prev) => ({ ...prev, [name]: value }));
        if (localFieldErrors[name] || fieldErrors[name]) {
            setLocalFieldErrors((prev) => ({ ...prev, [name]: "" }));
        }
        if (error) clearError();
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setProfileImage(file);
        setPreview(URL.createObjectURL(file));
    };

    const validate = () => {
        const errors: Record<string, string> = {};
        if (!formValues.fullName.trim()) errors.fullName = "Full name is required";
        if (!formValues.email.trim()) errors.email = "Email is required";
        else if (!/\S+@\S+\.\S+/.test(formValues.email)) errors.email = "Invalid email";
        if (!formValues.password) errors.password = "Password is required";
        else if (formValues.password.length < 8) errors.password = "Minimum 8 characters";
        if (formValues.password !== formValues.confirmPassword)
            errors.confirmPassword = "Passwords do not match";
        return errors;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const errors = validate();
        if (Object.keys(errors).length) { setLocalFieldErrors(errors); return; }

        const formData = new FormData();
        formData.append("fullName", formValues.fullName);
        formData.append("email", formValues.email);
        formData.append("password", formValues.password);
        if (profileImage) formData.append("profileImage", profileImage);

        await register(formData);
    };

    return (
        <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-linear-to-br from-[#1E2F44] via-[#2A4160] to-[#3F5F7F]">


            {/* ── Card ── */}
            <div
                className="relative z-10 w-full max-w-md mx-4 rounded-3xl overflow-hidden"
                style={{
                    background: "rgba(244, 247, 250, 0.92)",
                    backdropFilter: "blur(24px)",
                    boxShadow: "0 32px 80px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.6)",
                    border: "1px solid rgba(255,255,255,0.4)",
                }}
            >
                {/* Top frost bar */}
                <div className="h-1.5 w-full bg-linear-to-r from-[#3F5F7F] via-[#6F93B8] to-[#A9C7E3]" />

                <div className="px-8 py-8">
                    {/* Header */}
                    <div className="text-center mb-7">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-linear-to-br from-primary-dark to-primary mb-3 shadow-lg">
                            <Snowflake className="w-6 h-6 text-white" />
                        </div>
                        <h1
                            className="text-2xl font-bold text-primary-navy tracking-tight"
                            style={{ fontFamily: "'Georgia', 'Times New Roman', serif", letterSpacing: "-0.02em" }}
                        >
                            Create account
                        </h1>
                        <p className="text-xs text-primary-soft mt-1 tracking-wide">Join us — it only takes a moment</p>
                    </div>

                    {/* Avatar upload */}
                    <div className="flex justify-center mb-6">
                        <button
                            type="button"
                            onClick={() => fileRef.current?.click()}
                            className="relative group w-20 h-20 rounded-2xl overflow-hidden border-2 border-dashed border-primary-soft hover:border-primary transition-colors duration-200 bg-snow/80 cursor-pointer"
                        >
                            {preview ? (
                                <img src={preview} alt="avatar" className="w-full h-full object-cover" />
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full gap-1">
                                    <span className="text-2xl">📷</span>
                                    <span className="text-[9px] text-primary-soft font-semibold uppercase tracking-widest">Photo</span>
                                </div>
                            )}
                            <div className="absolute inset-0 bg-primary-navy/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                                <span className="text-white text-xs font-bold">Change</span>
                            </div>
                        </button>
                        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <FloatingInput
                            id="fullName"
                            name="fullName"
                            label="Full Name"
                            value={formValues.fullName}
                            onChange={handleChange}
                            error={localFieldErrors.fullName || fieldErrors.fullName}
                            autoComplete="name"
                        />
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
                            autoComplete="new-password"
                        />
                        <FloatingInput
                            id="confirmPassword"
                            name="confirmPassword"
                            type="password"
                            label="Confirm Password"
                            value={formValues.confirmPassword}
                            onChange={handleChange}
                            error={localFieldErrors.confirmPassword || fieldErrors.confirmPassword}
                            autoComplete="new-password"
                        />

                        {/* Password strength hint */}
                        {formValues.password && (
                            <div className="flex gap-1 px-1">
                                {[1, 2, 3, 4].map((level) => {
                                    const strength = Math.min(
                                        4,
                                        (formValues.password.length >= 8 ? 1 : 0) +
                                        (/[A-Z]/.test(formValues.password) ? 1 : 0) +
                                        (/[0-9]/.test(formValues.password) ? 1 : 0) +
                                        (/[^A-Za-z0-9]/.test(formValues.password) ? 1 : 0)
                                    );
                                    return (
                                        <div
                                            key={level}
                                            className="flex-1 h-1 rounded-full transition-all duration-300"
                                            style={{
                                                background: level <= strength
                                                    ? strength === 1 ? "#ef4444"
                                                        : strength === 2 ? "#f97316"
                                                            : strength === 3 ? "#eab308"
                                                                : "#22c55e"
                                                    : "#E6EBF0",
                                            }}
                                        />
                                    );
                                })}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full mt-2 py-3 rounded-xl text-sm font-semibold text-white tracking-wide transition-all duration-200 relative overflow-hidden group disabled:opacity-70 disabled:cursor-not-allowed"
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
                                    Creating account…
                                </span>
                            ) : (
                                "Create Account"
                            )}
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
                        disabled={isLoading}
                        className="w-full py-2.5 rounded-xl text-sm font-medium text-primary-navy border border-snow-soft bg-white hover:bg-snow/80 hover:border-primary-soft transition-all duration-200 flex items-center justify-center gap-2.5 disabled:opacity-60"
                    >
                        <GoogleIcon />
                        Continue with Google
                    </button>

                    {/* Footer */}
                    <p className="text-center text-xs text-primary-soft mt-6">
                        Already have an account?{" "}
                        <Link
                            href="/signin"
                            className="text-primary font-semibold hover:text-primary-dark transition-colors duration-150 underline-offset-2 hover:underline"
                        >
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>

            {/* Popup for errors and success */}
            <Popup
                open={popupOpen}
                type={popupType}
                title={popupType === "error" ? "Validation Error" : "Success"}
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