import {
    memo,
    useState,
    useCallback,
    useEffect,
    useRef,
    useMemo,
} from "react";
import { useShallow } from "zustand/shallow";
import type { Competition, TeamMember, RegistrationPayload } from "@/api/CompetitionApi";
import { useCompetitionStore } from "@/store/competetion.store";
import TeamMemberFields from "./TeamMembersFiled";

/* ─── Types ──────────────────────────────────────────────── */
interface FormValues {
    teamName: string;
    teamMembers: TeamMember[];
    paymentScreenshot: string;
    paymentFile: File | null;
}

type FormErrors = Partial<Record<string, string>>;

/* ─── Validators ─────────────────────────────────────────── */
function validateForm(
    values: FormValues,
    competition: Competition,
): FormErrors {
    const errors: FormErrors = {};

    if (competition.competitionType === "team") {
        if (!values.teamName.trim()) {
            errors.teamName = "Team name is required.";
        }
        if (values.teamMembers.length < competition.minParticipants) {
            errors.teamMembers = `Add at least ${competition.minParticipants} member(s).`;
        }
        values.teamMembers.forEach((m, i) => {
            if (!m.name.trim()) errors[`teamMembers.${i}.name`] = "Required";
            if (!m.registrationNumber.trim()) errors[`teamMembers.${i}.registrationNumber`] = "Required";
            if (!m.phoneNumber.trim()) errors[`teamMembers.${i}.phoneNumber`] = "Required";
            if (!m.universityName.trim()) errors[`teamMembers.${i}.universityName`] = "Required";
        });
    }

    if (competition.price && competition.price > 0 && !values.paymentScreenshot.trim() && !values.paymentFile) {
        errors.paymentScreenshot = "Payment screenshot is required.";
    }

    return errors;
}

/* ─── Initial form factory ───────────────────────────────── */
function buildInitial(competition: Competition): FormValues {
    return {
        teamName: "",
        teamMembers: [],
        paymentScreenshot: "",
        paymentFile: null,
    };
}

/* ─── Component ──────────────────────────────────────────── */
interface RegistrationModalProps {
    competition: Competition | null;
    onClose: () => void;
}

const RegistrationModal = memo(function RegistrationModal({
    competition,
    onClose,
}: RegistrationModalProps) {
    const { isRegistering, register, error, clearError } = useCompetitionStore(
        useShallow((s) => ({
            isRegistering: s.isRegistering,
            register: s.register,
            error: s.error,
            clearError: s.clearError,
        })),
    );

    const [values, setValues] = useState<FormValues>(() =>
        competition ? buildInitial(competition) : buildInitial({} as Competition),
    );
    const [errors, setErrors] = useState<FormErrors>({});
    const [success, setSuccess] = useState(false);
    const overlayRef = useRef<HTMLDivElement>(null);

    // Reset form when competition changes
    useEffect(() => {
        if (competition) {
            setValues(buildInitial(competition));
            setErrors({});
            setSuccess(false);
            clearError();
        }
    }, [competition?._id, clearError]);

    // Close on overlay click
    const handleOverlayClick = useCallback(
        (e: React.MouseEvent) => {
            if (e.target === overlayRef.current) onClose();
        },
        [onClose],
    );

    // Close on Escape
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [onClose]);

    /* ── Field handlers ───────────────────────────────────── */
    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const { name, value } = e.target;
            setValues((prev) => ({ ...prev, [name]: value }));
            setErrors((prev) => {
                if (!prev[name]) return prev;
                const next = { ...prev };
                delete next[name];
                return next;
            });
        },
        [],
    );

    const handleMembersChange = useCallback((members: TeamMember[]) => {
        setValues((prev) => ({ ...prev, teamMembers: members }));
        setErrors((prev) => {
            const next = { ...prev };
            delete next.teamMembers;
            return next;
        });
    }, []);

    const handleFileChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (!file) return;

            // Validate file type
            if (!file.type.startsWith('image/')) {
                setErrors((prev) => ({ ...prev, paymentScreenshot: 'Please select an image file' }));
                return;
            }

            // Validate file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                setErrors((prev) => ({ ...prev, paymentScreenshot: 'Image must be less than 5MB' }));
                return;
            }

            // Convert to base64
            const reader = new FileReader();
            reader.onloadend = () => {
                setValues((prev) => ({
                    ...prev,
                    paymentFile: file,
                    paymentScreenshot: reader.result as string
                }));
                setErrors((prev) => {
                    const next = { ...prev };
                    delete next.paymentScreenshot;
                    return next;
                });
            };
            reader.readAsDataURL(file);
        },
        [],
    );

    /* ── Submit ───────────────────────────────────────────── */
    const handleSubmit = useCallback(
        async (e: React.FormEvent) => {
            e.preventDefault();
            if (!competition) return;

            const errs = validateForm(values, competition);
            if (Object.keys(errs).length) {
                setErrors(errs);
                return;
            }

            const payload: RegistrationPayload = {};
            if (competition.competitionType === "team") {
                payload.teamName = values.teamName.trim();
                payload.teamMembers = values.teamMembers;
            }
            if (values.paymentScreenshot.trim()) {
                payload.paymentScreenshot = values.paymentScreenshot.trim();
            }

            await register(competition._id, payload);

            // Only show success if no error was set by store
            if (!useCompetitionStore.getState().error) {
                setSuccess(true);
            }
        },
        [competition, values, register],
    );

    const isTeam = competition?.competitionType === "team";
    const isPaid = (competition?.price ?? 0) > 0;

    const title = useMemo(
        () => competition?.title ?? "",
        [competition?.title],
    );

    if (!competition) return null;

    return (
        <div
            ref={overlayRef}
            onClick={handleOverlayClick}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-navy/30 backdrop-blur-sm"
        >
            <div className="bg-white rounded-2xl border border-snow-soft shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
                {/* Modal header */}
                <div className="flex items-start justify-between p-6 border-b border-snow-soft shrink-0">
                    <div>
                        <p className="text-[10px] font-mono tracking-widest text-primary mb-1">
                            REGISTRATION
                        </p>
                        <h2 className="text-lg font-bold text-primary-navy leading-snug">
                            {title}
                        </h2>
                        <div className="flex items-center gap-2 mt-1.5">
                            <span
                                className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full ${isTeam
                                    ? "bg-primary-light text-primary-dark"
                                    : "bg-primary-light text-primary-dark"
                                    }`}
                            >
                                {isTeam ? "👥 Team" : "👤 Solo"}
                            </span>
                            {isPaid && (
                                <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-primary-navy text-primary-light">
                                    PKR {competition.price?.toLocaleString()}
                                </span>
                            )}
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-8 h-8 rounded-xl border border-snow-soft flex items-center justify-center text-primary-soft hover:text-primary-dark hover:border-primary-soft transition-colors shrink-0"
                        aria-label="Close modal"
                    >
                        ×
                    </button>
                </div>

                {/* Success state */}
                {success ? (
                    <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8 text-center">
                        <div className="w-14 h-14 rounded-2xl bg-green-50 flex items-center justify-center text-2xl">
                            ✅
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-primary-navy">
                                Registered Successfully!
                            </h3>
                            <p className="text-sm text-primary-soft mt-1">
                                Your registration is pending admin approval. You'll be notified.
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="mt-2 px-6 py-2.5 rounded-xl text-sm font-semibold bg-linear-to-r from-primary-dark to-primary text-white hover:opacity-90 transition-opacity"
                        >
                            Done
                        </button>
                    </div>
                ) : (
                    <form
                        onSubmit={handleSubmit}
                        noValidate
                        className="flex-1 overflow-y-auto flex flex-col"
                    >
                        <div className="p-6 flex flex-col gap-5 flex-1">
                            {/* API error */}
                            {error && (
                                <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                                    <span className="shrink-0">⚠️</span>
                                    <p className="flex-1">{error}</p>
                                    <button
                                        type="button"
                                        onClick={clearError}
                                        className="shrink-0 text-red-400 hover:text-red-600 font-bold"
                                    >
                                        ×
                                    </button>
                                </div>
                            )}

                            {/* Team name — only for team competitions */}
                            {isTeam && (
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-primary-dark tracking-wide">
                                        Team Name
                                    </label>
                                    <input
                                        name="teamName"
                                        value={values.teamName}
                                        onChange={handleChange}
                                        placeholder="e.g. Code Crushers"
                                        disabled={isRegistering}
                                        className={`h-11 px-4 rounded-xl border text-sm text-primary-navy bg-snow
                      placeholder:text-primary-soft outline-none transition-all
                      focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/10
                      disabled:opacity-50
                      ${errors.teamName ? "border-red-300" : "border-snow-soft"}`}
                                    />
                                    {errors.teamName && (
                                        <p className="text-xs text-red-500">⚠ {errors.teamName}</p>
                                    )}
                                </div>
                            )}

                            {/* Team members */}
                            {isTeam && (
                                <>
                                    <TeamMemberFields
                                        members={values.teamMembers}
                                        max={competition.maxParticipants}
                                        min={competition.minParticipants}
                                        onChange={handleMembersChange}
                                        errors={errors}
                                        disabled={isRegistering}
                                    />
                                    {errors.teamMembers && (
                                        <p className="text-xs text-red-500 -mt-2">⚠ {errors.teamMembers}</p>
                                    )}
                                </>
                            )}

                            {/* Payment screenshot — only if price > 0 */}
                            {isPaid && (
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-primary-dark tracking-wide">
                                        Payment Screenshot
                                    </label>
                                    <div className="flex flex-col gap-3">
                                        <label
                                            className={`h-24 px-4 rounded-xl border-2 border-dashed cursor-pointer
                      transition-all flex flex-col items-center justify-center gap-1.5
                      hover:border-primary hover:bg-primary-light/20
                      ${errors.paymentScreenshot ? "border-red-300" : "border-snow-soft"}
                      ${isRegistering ? "opacity-50 cursor-not-allowed" : ""}`}
                                        >
                                            <span className="text-2xl">📎</span>
                                            <p className="text-xs text-primary-dark font-medium">
                                                {values.paymentFile ? values.paymentFile.name : "Click to upload image"}
                                            </p>
                                            <p className="text-[10px] text-primary-soft">
                                                PNG, JPG, JPEG (max 5MB)
                                            </p>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleFileChange}
                                                disabled={isRegistering}
                                                className="hidden"
                                            />
                                        </label>

                                        {/* Image preview */}
                                        {values.paymentScreenshot && (
                                            <div className="relative rounded-xl overflow-hidden border border-snow-soft">
                                                <img
                                                    src={values.paymentScreenshot}
                                                    alt="Payment screenshot preview"
                                                    className="w-full h-40 object-cover"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setValues(prev => ({ ...prev, paymentScreenshot: "", paymentFile: null }))}
                                                    disabled={isRegistering}
                                                    className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors flex items-center justify-center text-sm font-bold"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    {errors.paymentScreenshot && (
                                        <p className="text-xs text-red-500">⚠ {errors.paymentScreenshot}</p>
                                    )}
                                </div>
                            )}

                            {/* Solo note */}
                            {!isTeam && (
                                <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary-light/50 border border-primary-soft/30">
                                    <span className="text-lg shrink-0">👤</span>
                                    <p className="text-xs text-primary-dark">
                                        Solo competition — you'll be registered individually. No team details needed.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Sticky footer */}
                        <div className="px-6 py-4 border-t border-snow-soft flex items-center justify-between gap-3 shrink-0 bg-white">
                            <p className="text-[10px] font-mono text-primary-soft">
                                Pending admin approval after submission.
                            </p>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    disabled={isRegistering}
                                    className="px-4 py-2 rounded-xl text-xs font-semibold text-primary-dark border border-snow-soft hover:bg-snow transition-colors disabled:opacity-40"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isRegistering}
                                    className="px-5 py-2 rounded-xl text-xs font-bold bg-linear-to-r from-primary-dark to-primary text-white
                    hover:opacity-90 active:scale-95 transition-all duration-150
                    disabled:opacity-40 disabled:cursor-not-allowed
                    flex items-center gap-2"
                                >
                                    {isRegistering ? (
                                        <>
                                            <span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                            Submitting…
                                        </>
                                    ) : (
                                        "Submit Registration"
                                    )}
                                </button>
                            </div>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
});

export default RegistrationModal;