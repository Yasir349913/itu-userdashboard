"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";
import { Popup } from "@/components/common/PopUp";
import { useGoogleSignIn } from "@/hooks/useGoogleSignIn";

/* ============================
   LOGO MARK
============================ */
const LogoMark = () => (
    <div style={{ width: "40px", height: "40px", borderRadius: "8px", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Image
            src="/logo.png"
            alt="Taakra Logo"
            width={40}
            height={40}
            className="object-contain"
        />
    </div>
);

/* ============================
   GOOGLE ICON
============================ */
const GoogleIcon = () => (
    <svg viewBox="0 0 24 24" width="18" height="18">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
);

/* ============================
   CAMERA ICON
============================ */
const CameraIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#AAAAAA" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
        <circle cx="12" cy="13" r="4" />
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
        <div style={{ position: "relative" }}>
            <input
                id={id}
                {...props}
                type={isPassword ? (showPassword ? "text" : "password") : props.type}
                onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
                onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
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
                    boxSizing: "border-box",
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
                        ? { top: "7px", fontSize: "10px", fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase" as const, color: error ? "#DC2626" : focused ? "#5A8AB0" : "#999" }
                        : { top: "50%", transform: "translateY(-50%)", fontSize: "13.5px", color: "#999" }
                    ),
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
                    onMouseEnter={e => (e.currentTarget.style.color = "#111")}
                    onMouseLeave={e => (e.currentTarget.style.color = "#999")}
                >
                    {showPassword ? "HIDE" : "SHOW"}
                </button>
            )}

            {error && (
                <p style={{ margin: "5px 0 0 2px", fontSize: "11px", color: "#DC2626", display: "flex", alignItems: "center", gap: "4px" }}>
                    <span>⚠</span> {error}
                </p>
            )}
        </div>
    );
};

/* ============================
   PASSWORD STRENGTH BAR
============================ */
const PasswordStrength = ({ password }: { password: string }) => {
    const strength = Math.min(
        4,
        (password.length >= 8 ? 1 : 0) +
        (/[A-Z]/.test(password) ? 1 : 0) +
        (/[0-9]/.test(password) ? 1 : 0) +
        (/[^A-Za-z0-9]/.test(password) ? 1 : 0)
    );
    const colors = ["#E5E5E5", "#EF4444", "#F97316", "#EAB308", "#22C55E"];
    const labels = ["", "Weak", "Fair", "Good", "Strong"];

    return (
        <div style={{ padding: "0 2px" }}>
            <div style={{ display: "flex", gap: "4px", marginBottom: "4px" }}>
                {[1, 2, 3, 4].map((level) => (
                    <div
                        key={level}
                        style={{
                            flex: 1,
                            height: "3px",
                            borderRadius: "99px",
                            background: level <= strength ? colors[strength] : "#EBEBEB",
                            transition: "background 0.3s ease",
                        }}
                    />
                ))}
            </div>
            {strength > 0 && (
                <p style={{ fontSize: "11px", color: colors[strength], fontWeight: 500, margin: 0, textAlign: "right" }}>
                    {labels[strength]}
                </p>
            )}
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
    const [mounted, setMounted] = useState(false);
    const [popupOpen, setPopupOpen] = useState(false);
    const [popupType, setPopupType] = useState<"success" | "error" | "info">("error");
    const [popupMessage, setPopupMessage] = useState("");
    const [avatarHovered, setAvatarHovered] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);

    useEffect(() => { setTimeout(() => setMounted(true), 40); }, []);

    // Cleanup object URL on unmount to prevent memory leaks
    useEffect(() => {
        return () => {
            if (preview) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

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

    useEffect(() => {
        if (error && Object.keys(fieldErrors).length === 0) {
            setPopupMessage(error);
            setPopupType("error");
            setPopupOpen(true);
        }
    }, [error, fieldErrors]);

    useEffect(() => {
        if (isAuthenticated) {
            setPopupMessage("Account created! Redirecting…");
            setPopupType("success");
            setPopupOpen(true);

            // Clear form data and preview
            setFormValues({
                fullName: "",
                email: "",
                password: "",
                confirmPassword: "",
            });
            setProfileImage(null);
            if (preview) {
                URL.revokeObjectURL(preview);
            }
            setPreview(null);
            // Clear file input
            if (fileRef.current) fileRef.current.value = '';

            setTimeout(() => router.push("/dashboard"), 2000);
        }
    }, [isAuthenticated]);

    useGoogleSignIn({
        onSuccess: () => { router.push("/dashboard"); },
        onError: (error) => {
            setPopupMessage(error);
            setPopupType("error");
            setPopupOpen(true);
        },
    });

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
        if (!file) {
            // Clear preview if no file selected
            setProfileImage(null);
            setPreview(null);
            return;
        }

        // Validate file type
        if (!file.type.startsWith('image/')) {
            setPopupMessage("Please select a valid image file (JPG, PNG, etc.)");
            setPopupType("error");
            setPopupOpen(true);
            // Reset the input so same file can be selected again
            if (fileRef.current) fileRef.current.value = '';
            // Clear the stored file and preview
            setProfileImage(null);
            setPreview(null);
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            setPopupMessage("Image size must be less than 5MB");
            setPopupType("error");
            setPopupOpen(true);
            // Reset the input so same file can be selected again
            if (fileRef.current) fileRef.current.value = '';
            // Clear the stored file and preview
            setProfileImage(null);
            setPreview(null);
            return;
        }

        // Clean up previous preview URL to avoid memory leaks
        if (preview) {
            URL.revokeObjectURL(preview);
        }

        // Store the actual File object and create preview
        console.log("📸 File from input:", file);
        console.log("📸 File properties:", {
            name: file.name,
            size: file.size,
            type: file.type,
            lastModified: new Date(file.lastModified).toISOString(),
            isFile: file instanceof File,
            isBlob: file instanceof Blob,
            constructor: file.constructor.name
        });

        // ✅ CORRECT: Store the actual File object
        setProfileImage(file);

        // Create preview URL (separate from the File object)
        const previewUrl = URL.createObjectURL(file);
        console.log("🖼️ Preview URL created:", previewUrl);
        setPreview(previewUrl);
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

        console.log("🔍 SUBMIT - Checking profileImage state:");
        console.log("  - profileImage value:", profileImage);
        console.log("  - Is File?", profileImage instanceof File);
        console.log("  - Is Blob?", profileImage instanceof Blob);
        if (profileImage) {
            console.log("  - Type:", typeof profileImage);
            console.log("  - Constructor:", profileImage.constructor.name);
            if (profileImage instanceof File) {
                console.log("  - File name:", profileImage.name);
                console.log("  - File size:", profileImage.size);
                console.log("  - File type:", profileImage.type);
            }
        }

        const formData = new FormData();
        formData.append("fullName", formValues.fullName);
        formData.append("email", formValues.email);
        formData.append("password", formValues.password);

        // Append profile image if it exists - must be the actual File object
        if (profileImage instanceof File) {
            console.log("✅ APPENDING FILE to FormData:", {
                name: profileImage.name,
                size: profileImage.size,
                type: profileImage.type
            });
            formData.append("profileImage", profileImage);
        } else {
            console.log("❌ NOT A FILE - profileImage is:", typeof profileImage, profileImage);
        }

        // Debug: Log all FormData entries
        console.log("\n📤 FINAL FormData contents:");
        for (let pair of formData.entries()) {
            if (pair[1] instanceof File) {
                console.log(`  ✅ ${pair[0]} = [File: ${pair[1].name}, ${pair[1].size} bytes, ${pair[1].type}]`);
            } else {
                console.log(`  📝 ${pair[0]} = ${pair[1]}`);
            }
        }

        await register(formData);
    };

    return (
        <div style={{
            minHeight: "100vh",
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#FFFFFF",
            fontFamily: "'DM Sans', 'Helvetica Neue', Arial, sans-serif",
            position: "relative",
            overflow: "hidden",
            padding: "24px 0",
        }}>
            {/* Subtle bg accents */}
            <div style={{
                position: "absolute", top: "-120px", right: "-120px",
                width: "480px", height: "480px", borderRadius: "50%",
                background: "radial-gradient(circle, #CFE6F7 0%, transparent 70%)",
                opacity: 0.45, pointerEvents: "none",
            }} />
            <div style={{
                position: "absolute", bottom: "-80px", left: "-80px",
                width: "320px", height: "320px", borderRadius: "50%",
                background: "radial-gradient(circle, #A9C7E3 0%, transparent 70%)",
                opacity: 0.22, pointerEvents: "none",
            }} />

            {/* ── Card ── */}
            <div
                style={{
                    position: "relative",
                    zIndex: 10,
                    width: "100%",
                    maxWidth: "560px",
                    margin: "0 16px",
                    background: "#FFFFFF",
                    borderRadius: "16px",
                    border: "1px solid #E8E8E8",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.06), 0 16px 48px rgba(0,0,0,0.07)",
                    opacity: mounted ? 1 : 0,
                    transform: mounted ? "translateY(0)" : "translateY(12px)",
                    transition: "opacity 0.5s ease, transform 0.5s ease",
                    overflow: "hidden",
                }}
            >
                {/* Top accent line */}
                <div style={{ height: "3px", background: "linear-gradient(90deg, #CFE6F7, #A9C7E3, #7AAECB)" }} />

                <div style={{ padding: "36px 36px 32px" }}>
                    {/* Header */}
                    <div style={{ marginBottom: "28px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
                            <LogoMark />
                            <span style={{ fontSize: "16px", fontWeight: 700, color: "#111", letterSpacing: "-0.01em" }}>
                                TAAKRA
                            </span>
                        </div>
                        <h1 style={{
                            fontSize: "22px", fontWeight: 700, color: "#111111",
                            margin: "0 0 6px", letterSpacing: "-0.03em", lineHeight: 1.2,
                        }}>
                            Create your account
                        </h1>
                        <p style={{ fontSize: "13px", color: "#888", margin: 0, lineHeight: 1.5 }}>
                            Join us — it only takes a moment
                        </p>
                    </div>

                    {/* Google Button */}
                    <button
                        type="button"
                        onClick={() => {
                            const googleBtn = document.querySelector<HTMLElement>("#googleSignInDiv [role='button']");
                            googleBtn?.click();
                        }}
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
                        onMouseEnter={e => {
                            (e.currentTarget as HTMLButtonElement).style.background = "#FAFAFA";
                            (e.currentTarget as HTMLButtonElement).style.borderColor = "#C5C5C5";
                            (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 2px 8px rgba(0,0,0,0.07)";
                        }}
                        onMouseLeave={e => {
                            (e.currentTarget as HTMLButtonElement).style.background = "#FFFFFF";
                            (e.currentTarget as HTMLButtonElement).style.borderColor = "#E0E0E0";
                            (e.currentTarget as HTMLButtonElement).style.boxShadow = "none";
                        }}
                    >
                        <GoogleIcon />
                        Continue with Google
                    </button>
                    <div id="googleSignInDiv" style={{ display: "none" }} />

                    {/* Divider */}
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
                        <div style={{ flex: 1, height: "1px", background: "#EBEBEB" }} />
                        <span style={{ fontSize: "11px", color: "#BBBBBB", fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase" }}>
                            or
                        </span>
                        <div style={{ flex: 1, height: "1px", background: "#EBEBEB" }} />
                    </div>

                    {/* Avatar upload */}
                    <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "20px" }}>
                        <button
                            type="button"
                            onClick={() => fileRef.current?.click()}
                            onMouseEnter={() => setAvatarHovered(true)}
                            onMouseLeave={() => setAvatarHovered(false)}
                            style={{
                                position: "relative",
                                width: "60px",
                                height: "60px",
                                borderRadius: "12px",
                                border: "1.5px dashed",
                                borderColor: avatarHovered ? "#A9C7E3" : "#DDDDDD",
                                background: preview ? "transparent" : "#F8F8F8",
                                cursor: "pointer",
                                flexShrink: 0,
                                overflow: "hidden",
                                transition: "border-color 0.2s ease",
                                padding: 0,
                            }}
                        >
                            {preview ? (
                                <>
                                    <img src={preview} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                                    <div style={{
                                        position: "absolute", inset: 0,
                                        background: "rgba(0,0,0,0.35)",
                                        opacity: avatarHovered ? 1 : 0,
                                        transition: "opacity 0.2s ease",
                                        display: "flex", alignItems: "center", justifyContent: "center",
                                    }}>
                                        <span style={{ fontSize: "10px", fontWeight: 700, color: "#fff", letterSpacing: "0.05em" }}>CHANGE</span>
                                    </div>
                                </>
                            ) : (
                                <div style={{
                                    display: "flex", flexDirection: "column",
                                    alignItems: "center", justifyContent: "center",
                                    height: "100%", gap: "4px",
                                    opacity: avatarHovered ? 0.7 : 1,
                                    transition: "opacity 0.2s",
                                }}>
                                    <CameraIcon />
                                </div>
                            )}
                        </button>
                        <div>
                            <p style={{ fontSize: "13px", fontWeight: 500, color: "#333", margin: "0 0 2px" }}>
                                Profile photo
                            </p>
                            <p style={{ fontSize: "12px", color: "#AAA", margin: 0 }}>
                                Optional · JPG or PNG
                            </p>
                        </div>
                        <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleImageChange} />
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                        {/* Row 1: Full name + Email */}
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                            <FloatingInput
                                id="fullName"
                                name="fullName"
                                label="Full name"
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
                        </div>

                        {/* Row 2: Password + Confirm */}
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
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
                                {formValues.password && <PasswordStrength password={formValues.password} />}
                            </div>
                            <FloatingInput
                                id="confirmPassword"
                                name="confirmPassword"
                                type="password"
                                label="Confirm password"
                                value={formValues.confirmPassword}
                                onChange={handleChange}
                                error={localFieldErrors.confirmPassword || fieldErrors.confirmPassword}
                                autoComplete="new-password"
                            />
                        </div>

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
                            onMouseEnter={e => {
                                if (!isLoading) (e.currentTarget as HTMLButtonElement).style.background = "#222";
                            }}
                            onMouseLeave={e => {
                                if (!isLoading) (e.currentTarget as HTMLButtonElement).style.background = "#111111";
                            }}
                        >
                            {isLoading ? (
                                <>
                                    <svg style={{ animation: "spin 1s linear infinite", width: "14px", height: "14px" }}
                                        viewBox="0 0 24 24" fill="none">
                                        <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3.5" />
                                        <path d="M12 2a10 10 0 0 1 10 10" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
                                    </svg>
                                    Creating account…
                                </>
                            ) : "Create account"}
                        </button>
                    </form>

                    {/* Footer */}
                    <p style={{
                        textAlign: "center",
                        fontSize: "12.5px",
                        color: "#999",
                        marginTop: "24px",
                        marginBottom: 0,
                    }}>
                        Already have an account?{" "}
                        <Link
                            href="/signin"
                            style={{
                                color: "#111",
                                fontWeight: 600,
                                textDecoration: "none",
                                borderBottom: "1px solid #111",
                                paddingBottom: "1px",
                                transition: "opacity 0.15s",
                            }}
                        >
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>

            {/* Popup */}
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

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&display=swap');
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
}