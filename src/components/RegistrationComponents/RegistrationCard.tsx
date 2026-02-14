import { memo, useCallback, useMemo, useState } from "react";
import type { Registration } from "@/api/CompetitionApi";
import StatusBadge from "./StatusBadge";


interface RegistrationCardProps {
    registration: Registration;
}

// Module-level formatters — never recreated
const dateFmt = new Intl.DateTimeFormat("en-US", {
    weekday: "short", month: "short", day: "numeric", year: "numeric",
});
const timeFmt = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit", minute: "2-digit", hour12: true,
});
const shortFmt = new Intl.DateTimeFormat("en-US", {
    month: "short", day: "numeric", year: "numeric",
});

const STATUS_ACCENT: Record<string, string> = {
    pending: "from-yellow-400 to-yellow-300",
    approved: "from-green-500  to-green-400",
    rejected: "from-red-400    to-red-300",
};

const RegistrationCard = memo(function RegistrationCard({
    registration,
}: RegistrationCardProps) {
    const [expanded, setExpanded] = useState(false);
    const toggle = useCallback(() => setExpanded((p) => !p), []);

    const { competition } = registration;
    const status = registration.status ?? "pending";

    const eventDate = useMemo(
        () => (competition?.eventDate ? dateFmt.format(new Date(competition.eventDate)) : "—"),
        [competition?.eventDate],
    );

    const timeRange = useMemo(() => {
        if (!competition?.startTime || !competition?.endTime) return "—";
        return `${timeFmt.format(new Date(competition.startTime))} – ${timeFmt.format(new Date(competition.endTime))}`;
    }, [competition?.startTime, competition?.endTime]);

    const registeredOn = useMemo(
        () => (registration.createdAt ? shortFmt.format(new Date(registration.createdAt)) : "—"),
        [registration.createdAt],
    );

    const hasExpandable =
        registration.teamMembers?.length ||
        registration.paymentScreenshot;

    const accentClass = STATUS_ACCENT[status] ?? STATUS_ACCENT.pending;

    return (
        <div className="bg-white rounded-2xl border border-snow-soft shadow-sm overflow-hidden flex flex-col hover:border-primary-soft hover:shadow-md transition-all duration-200">
            {/* Status accent strip */}
            <div className={`h-1 bg-gradient-to-r ${accentClass}`} />

            <div className="p-5 flex flex-col gap-4">
                {/* Status + registered date */}
                <div className="flex items-center justify-between gap-2">
                    <StatusBadge status={status} />
                    <span className="text-[10px] font-mono text-primary-soft shrink-0">
                        Registered {registeredOn}
                    </span>
                </div>

                {/* Competition title + category */}
                <div>
                    <h3 className="text-sm font-bold text-primary-navy leading-snug line-clamp-2">
                        {competition?.title ?? "Competition"}
                    </h3>
                    <p className="text-xs font-mono text-primary mt-0.5 capitalize">
                        {competition?.category ?? "—"}
                    </p>
                </div>

                {/* Meta pills */}
                <div className="flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold font-mono bg-primary-light text-primary-dark border border-primary-soft/40">
                        {competition?.competitionType === "solo" ? "👤 Solo" : "👥 Team"}
                    </span>

                    {(competition?.price ?? 0) > 0 ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold font-mono bg-primary-navy text-primary-light">
                            PKR {competition?.price?.toLocaleString()}
                        </span>
                    ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold font-mono bg-green-50 text-green-700 border border-green-200">
                            Free
                        </span>
                    )}

                    {registration.teamName && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold font-mono bg-snow border border-snow-soft text-primary-dark truncate max-w-[120px]">
                            🏷️ {registration.teamName}
                        </span>
                    )}
                </div>

                {/* Event date / time */}
                <div className="flex items-center gap-3 text-[11px] font-mono text-primary-soft">
                    <span>📅 {eventDate}</span>
                    <span className="text-snow-soft">|</span>
                    <span>🕐 {timeRange}</span>
                </div>

                {/* Footer */}
                <div className="pt-3 border-t border-snow-soft flex items-center justify-between">
                    <span
                        className={`text-xs font-semibold ${status === "approved"
                            ? "text-green-600"
                            : status === "rejected"
                                ? "text-red-500"
                                : "text-yellow-600"
                            }`}
                    >
                        {status === "approved"
                            ? "Approved ✓"
                            : status === "rejected"
                                ? "Rejected"
                                : "Awaiting approval"}
                    </span>

                    {hasExpandable && (
                        <button
                            onClick={toggle}
                            className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors"
                        >
                            {expanded ? "Less ↑" : "Details ↓"}
                        </button>
                    )}
                </div>

                {/* Expandable section */}
                {expanded && (
                    <div className="flex flex-col gap-3 pt-1">
                        {/* Payment screenshot */}
                        {registration.paymentScreenshot && (
                            <div className="flex flex-col gap-1.5">
                                <p className="text-[10px] font-mono tracking-widest text-primary">
                                    PAYMENT SCREENSHOT
                                </p>
                                <a
                                    href={registration.paymentScreenshot}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-primary underline underline-offset-2 hover:text-primary-dark transition-colors truncate"
                                >
                                    {registration.paymentScreenshot}
                                </a>
                            </div>
                        )}

                        {/* Team members */}
                        {!!registration.teamMembers?.length && (
                            <div className="flex flex-col gap-2">
                                <p className="text-[10px] font-mono tracking-widest text-primary">
                                    TEAM MEMBERS ({registration.teamMembers.length})
                                </p>
                                <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-0.5">
                                    {registration.teamMembers.map((m, i) => (
                                        <div
                                            key={i}
                                            className="rounded-xl border border-snow-soft bg-snow p-3 grid grid-cols-2 gap-x-4 gap-y-1.5"
                                        >
                                            {(
                                                [
                                                    ["NAME", m.name],
                                                    ["REG NO.", m.registrationNumber],
                                                    ["PHONE", m.phoneNumber],
                                                    ["UNIVERSITY", m.universityName],
                                                ] as [string, string][]
                                            ).map(([label, val]) => (
                                                <div key={label}>
                                                    <p className="text-[9px] font-mono tracking-widest text-primary-soft">
                                                        {label}
                                                    </p>
                                                    <p className="text-xs font-semibold text-primary-navy truncate">
                                                        {val}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
});

export default RegistrationCard;