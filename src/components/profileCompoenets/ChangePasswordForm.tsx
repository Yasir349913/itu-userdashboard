import { useUserStore } from "@/store/user.store";
import { memo, useState, useCallback, useRef, useEffect } from "react";
import InputField from "./InputField";

interface PasswordValues {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}

interface PasswordErrors {
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
}

const INITIAL: PasswordValues = {
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
};

function validate(v: PasswordValues): PasswordErrors {
    const errors: PasswordErrors = {};

    if (!v.currentPassword) {
        errors.currentPassword = "Current password is required.";
    }
    if (!v.newPassword) {
        errors.newPassword = "New password is required.";
    } else if (v.newPassword.length < 8) {
        errors.newPassword = "Must be at least 8 characters.";
    } else if (!/[A-Z]/.test(v.newPassword)) {
        errors.newPassword = "Must include at least one uppercase letter.";
    } else if (!/[0-9]/.test(v.newPassword)) {
        errors.newPassword = "Must include at least one number.";
    }
    if (!v.confirmPassword) {
        errors.confirmPassword = "Please confirm your new password.";
    } else if (v.newPassword !== v.confirmPassword) {
        errors.confirmPassword = "Passwords do not match.";
    }

    return errors;
}

// Password strength util
function getStrength(password: string): { score: number; label: string; color: string } {
    if (!password) return { score: 0, label: "", color: "" };
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2) return { score, label: "Weak", color: "bg-red-400" };
    if (score <= 3) return { score, label: "Fair", color: "bg-yellow-400" };
    if (score <= 4) return { score, label: "Good", color: "bg-primary-soft" };
    return { score, label: "Strong", color: "bg-green-400" };
}

const ChangePasswordForm = memo(function ChangePasswordForm() {
    const { profile, isLoading, changePassword } = useUserStore();

    const [values, setValues] = useState<PasswordValues>(INITIAL);
    const [errors, setErrors] = useState<PasswordErrors>({});
    const [saved, setSaved] = useState(false);
    const [visible, setVisible] = useState({
        current: false,
        next: false,
        confirm: false,
    });
    const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const strength = getStrength(values.newPassword);

    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const { name, value } = e.target;
            setValues((prev) => ({ ...prev, [name]: value }));
            setErrors((prev) => {
                if (!prev[name as keyof PasswordErrors]) return prev;
                const next = { ...prev };
                delete next[name as keyof PasswordErrors];
                return next;
            });
        },
        [],
    );

    const toggleVisible = useCallback(
        (field: keyof typeof visible) => () =>
            setVisible((prev) => ({ ...prev, [field]: !prev[field] })),
        [],
    );

    const handleSubmit = useCallback(
        async (e: React.FormEvent) => {
            e.preventDefault();
            const errs = validate(values);
            if (Object.keys(errs).length) {
                setErrors(errs);
                return;
            }
            await changePassword(
                values.currentPassword,
                values.newPassword,
                values.confirmPassword,
            );
            setValues(INITIAL);
            setSaved(true);
            if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
            savedTimerRef.current = setTimeout(() => setSaved(false), 3000);
        },
        [values, changePassword],
    );

    useEffect(() => {
        return () => {
            if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
        };
    }, []);

    // Hide entire section for Google users — they have no local password
    if (profile?.authProvider === "google") {
        return (
            <div className="bg-white rounded-2xl border border-snow-soft shadow-sm p-6 flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-snow flex items-center justify-center text-xl shrink-0">
                    🔒
                </div>
                <div>
                    <h3 className="text-base font-bold text-primary-navy">Password</h3>
                    <p className="text-sm text-primary-soft mt-0.5">
                        Your account is managed by Google — no local password required.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-white rounded-2xl border border-snow-soft shadow-sm p-6 flex flex-col gap-5"
        >
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-snow-soft">
                <div>
                    <h3 className="text-base font-bold text-primary-navy">
                        Change Password
                    </h3>
                    <p className="text-xs text-primary-soft mt-0.5">
                        Use a strong password with letters, numbers, and symbols.
                    </p>
                </div>
                <span className="w-9 h-9 rounded-xl bg-snow flex items-center justify-center text-lg shrink-0">
                    🔑
                </span>
            </div>

            {/* Current password */}
            <div className="relative">
                <InputField
                    label="Current Password"
                    name="currentPassword"
                    type={visible.current ? "text" : "password"}
                    value={values.currentPassword}
                    onChange={handleChange}
                    placeholder="Enter current password"
                    error={errors.currentPassword}
                    disabled={isLoading}
                    autoComplete="current-password"
                />
                <button
                    type="button"
                    onClick={toggleVisible("current")}
                    className="absolute right-3 top-7.5 text-primary-soft hover:text-primary-dark transition-colors text-sm"
                    aria-label="Toggle visibility"
                    tabIndex={-1}
                >
                    {visible.current ? "🙈" : "👁️"}
                </button>
            </div>

            {/* New + Confirm side by side */}
            <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                    <div className="relative">
                        <InputField
                            label="New Password"
                            name="newPassword"
                            type={visible.next ? "text" : "password"}
                            value={values.newPassword}
                            onChange={handleChange}
                            placeholder="Min 8 chars, 1 uppercase, 1 number"
                            error={errors.newPassword}
                            disabled={isLoading}
                            autoComplete="new-password"
                        />
                        <button
                            type="button"
                            onClick={toggleVisible("next")}
                            className="absolute right-3 top-7.5 text-primary-soft hover:text-primary-dark transition-colors text-sm"
                            aria-label="Toggle visibility"
                            tabIndex={-1}
                        >
                            {visible.next ? "🙈" : "👁️"}
                        </button>
                    </div>

                    {/* Strength bar */}
                    {values.newPassword && (
                        <div className="flex items-center gap-2 mt-1">
                            <div className="flex-1 flex gap-0.5 h-1">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <div
                                        key={i}
                                        className={`flex-1 rounded-full transition-all duration-300 ${i < strength.score ? strength.color : "bg-snow-soft"
                                            }`}
                                    />
                                ))}
                            </div>
                            <span className="text-[10px] font-mono text-primary-soft shrink-0">
                                {strength.label}
                            </span>
                        </div>
                    )}
                </div>

                <div className="relative">
                    <InputField
                        label="Confirm Password"
                        name="confirmPassword"
                        type={visible.confirm ? "text" : "password"}
                        value={values.confirmPassword}
                        onChange={handleChange}
                        placeholder="Repeat new password"
                        error={errors.confirmPassword}
                        disabled={isLoading}
                        autoComplete="new-password"
                    />
                    <button
                        type="button"
                        onClick={toggleVisible("confirm")}
                        className="absolute right-3 top-7.5 text-primary-soft hover:text-primary-dark transition-colors text-sm"
                        aria-label="Toggle visibility"
                        tabIndex={-1}
                    >
                        {visible.confirm ? "🙈" : "👁️"}
                    </button>
                </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-2">
                <div
                    className={`flex items-center gap-2 text-xs text-green-600 font-medium transition-all duration-300 ${saved ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1"
                        }`}
                >
                    <span>✓</span> Password updated
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-linear-to-r from-primary-dark to-primary text-white
            hover:opacity-90 active:scale-95 transition-all duration-150
            disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100
            flex items-center gap-2"
                >
                    {isLoading ? (
                        <>
                            <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                            Updating…
                        </>
                    ) : (
                        "Update Password"
                    )}
                </button>
            </div>
        </form>
    );
});

export default ChangePasswordForm;