import { memo, useCallback, useMemo } from "react";
import type { Competition, Registration } from "@/api/CompetitionApi";
import CompetitionBadge from "./CompetitionBadge";

interface CompetitionCardProps {
    competition: Competition;
    onRegister: (competition: Competition) => void;
    isRegistered?: boolean;
}

// Module-level date formatter
const dateFormatter = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
});

// Stable color map for category accent strip
const CATEGORY_COLORS: Record<string, string> = {
    programming: "from-primary-dark to-primary",
    design: "from-primary to-primary-soft",
    quiz: "from-primary-soft to-primary-light",
    gaming: "from-primary-navy to-primary-dark",
    default: "from-primary-dark to-primary",
};

const CompetitionCard = memo(function CompetitionCard({
    competition,
    onRegister,
    isRegistered = false,
}: CompetitionCardProps) {
    const handleRegister = useCallback(
        () => onRegister(competition),
        [onRegister, competition],
    );

    const eventDate = useMemo(
        () => dateFormatter.format(new Date(competition.eventDate)),
        [competition.eventDate],
    );

    const timeRange = useMemo(() => {
        const start = timeFormatter.format(new Date(competition.startTime));
        const end = timeFormatter.format(new Date(competition.endTime));
        return `${start} – ${end}`;
    }, [competition.startTime, competition.endTime]);

    const accentClass =
        CATEGORY_COLORS[competition.category?.toLowerCase()] ?? CATEGORY_COLORS.default;

    return (
        <div className="bg-white rounded-2xl border border-snow-soft shadow-sm overflow-hidden flex flex-col group hover:border-primary-soft hover:shadow-md transition-all duration-200">
            {/* Accent strip */}
            <div className={`h-1 bg-gradient-to-r ${accentClass}`} />

            <div className="p-5 flex flex-col gap-4 flex-1">
                {/* Title + registration status */}
                <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                        <h3 className="text-base font-bold text-primary-navy leading-snug truncate">
                            {competition.title}
                        </h3>
                        <p className="text-xs font-mono text-primary mt-0.5 capitalize">
                            {competition.category}
                        </p>
                    </div>
                    <CompetitionBadge
                        variant={isRegistered ? "registered" : (competition.registrationOpen ? "open" : "closed")}
                        label={isRegistered ? "Registered" : (competition.registrationOpen ? "Open" : "Closed")}
                    />
                </div>

                {/* Meta pills */}
                <div className="flex flex-wrap gap-1.5">
                    <CompetitionBadge
                        variant={competition.competitionType}
                        label={competition.competitionType === "solo" ? "👤 Solo" : "👥 Team"}
                    />
                    {competition.price !== undefined && competition.price > 0 && (
                        <CompetitionBadge
                            variant="price"
                            label={`PKR ${competition.price.toLocaleString()}`}
                        />
                    )}
                    {competition.price === 0 && (
                        <CompetitionBadge variant="open" label="Free" />
                    )}
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-snow border border-snow-soft text-primary-dark">
                        👥 {competition.minParticipants}–{competition.maxParticipants} members
                    </span>
                </div>

                {/* Description */}
                <p className="text-xs text-primary line-clamp-2 leading-relaxed flex-1">
                    {competition.description}
                </p>

                {/* Date / time row */}
                <div className="flex items-center gap-3 text-xs font-mono text-primary-soft">
                    <span className="flex items-center gap-1">
                        📅 {eventDate}
                    </span>
                    <span className="text-snow-soft">|</span>
                    <span className="flex items-center gap-1">
                        🕐 {timeRange}
                    </span>
                </div>

                {/* Footer CTA */}
                <div className="flex items-center justify-between pt-3 border-t border-snow-soft">
                    <span
                        className={`text-xs font-semibold ${competition.registrationOpen
                            ? "text-green-600"
                            : "text-red-500"
                            }`}
                    >
                        {competition.registrationOpen
                            ? "Registration open"
                            : "Registration closed"}
                    </span>

                    <button
                        onClick={handleRegister}
                        disabled={isRegistered || !competition.registrationOpen || !competition.isActive}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-primary-dark to-primary text-white
              hover:opacity-90 active:scale-95 transition-all duration-150
              disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
                    >
                        {isRegistered ? "Registered" : "Register"}
                    </button>
                </div>
            </div>
        </div>
    );
});

export default CompetitionCard;