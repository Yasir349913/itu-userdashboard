import { memo, useState, useCallback, useRef, useMemo, useEffect } from "react";
import InputField from "./InputField";
import { useUserStore } from "@/store/user.store";

interface FormValues {
    fullName: string;
}

interface FormErrors {
    fullName?: string;
}

function validate(values: FormValues): FormErrors {
    const errors: FormErrors = {};
    if (!values.fullName.trim()) {
        errors.fullName = "Full name is required.";
    } else if (values.fullName.trim().length < 2) {
        errors.fullName = "Name must be at least 2 characters.";
    }
    return errors;
}

const EditProfileForm = memo(function EditProfileForm() {
    const { profile, isLoading, updateProfile } = useUserStore();

    // Seed form from profile — only when profile.fullName changes
    const [values, setValues] = useState<FormValues>({
        fullName: profile?.fullName ?? "",
    });
    const [errors, setErrors] = useState<FormErrors>({});
    const [saved, setSaved] = useState(false);
    const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Sync if profile updates externally (e.g. another tab or optimistic reset)
    useEffect(() => {
        if (profile?.fullName) {
            setValues({ fullName: profile.fullName });
        }
    }, [profile?.fullName]);

    // Stable change handler — one per field name
    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const { name, value } = e.target;
            setValues((prev) => ({ ...prev, [name]: value }));
            // Clear field error on change
            setErrors((prev) => {
                if (!prev[name as keyof FormErrors]) return prev;
                const next = { ...prev };
                delete next[name as keyof FormErrors];
                return next;
            });
        },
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

            const formData = new FormData();
            formData.append("fullName", values.fullName.trim());
            await updateProfile(formData);

            // Show saved confirmation
            setSaved(true);
            if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
            savedTimerRef.current = setTimeout(() => setSaved(false), 3000);
        },
        [values, updateProfile],
    );

    // Cleanup timer on unmount
    useEffect(() => {
        return () => {
            if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
        };
    }, []);

    const isDirty = useMemo(
        () => values.fullName.trim() !== (profile?.fullName ?? "").trim(),
        [values.fullName, profile?.fullName],
    );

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
                        Profile Information
                    </h3>
                    <p className="text-xs text-primary-soft mt-0.5">
                        Update your display name and public details.
                    </p>
                </div>
                <span className="w-9 h-9 rounded-xl bg-snow flex items-center justify-center text-lg shrink-0">
                    👤
                </span>
            </div>

            {/* Fields */}
            <div className="grid grid-cols-2 gap-4">
                <InputField
                    label="Full Name"
                    name="fullName"
                    value={values.fullName}
                    onChange={handleChange}
                    placeholder="Alex Morgan"
                    error={errors.fullName}
                    disabled={isLoading}
                    autoComplete="name"
                />

                {/* Email is read-only — comes from store, not editable here */}
                <InputField
                    label="Email Address"
                    name="email"
                    value={profile?.email ?? ""}
                    placeholder="your@email.com"
                    disabled
                    hint="Email cannot be changed here."
                    autoComplete="email"
                />

                {/* Auth provider — read-only info field */}
                <InputField
                    label="Auth Provider"
                    name="authProvider"
                    value={profile?.authProvider === "google" ? "Google OAuth" : "Local Account"}
                    disabled
                    hint={
                        profile?.authProvider === "google"
                            ? "Managed by Google."
                            : "Password-based account."
                    }
                />

                {/* Member since */}
                <InputField
                    label="Member Since"
                    name="createdAt"
                    value={
                        profile?.createdAt
                            ? new Date(profile.createdAt).toLocaleDateString("en-US", {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                            })
                            : ""
                    }
                    disabled
                />
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-2">
                {/* Saved toast */}
                <div
                    className={`flex items-center gap-2 text-xs text-green-600 font-medium transition-all duration-300 ${saved ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1"
                        }`}
                >
                    <span>✓</span> Changes saved
                </div>

                <button
                    type="submit"
                    disabled={isLoading || !isDirty}
                        className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-linear-to-r from-primary-dark to-primary text-white
            hover:opacity-90 active:scale-95 transition-all duration-150
            disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100
            flex items-center gap-2"
                >
                    {isLoading ? (
                        <>
                            <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                            Saving…
                        </>
                    ) : (
                        "Save Changes"
                    )}
                </button>
            </div>
        </form>
    );
});

export default EditProfileForm;