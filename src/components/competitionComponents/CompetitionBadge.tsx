import { memo } from "react";

type BadgeVariant = "solo" | "team" | "open" | "closed" | "registered" | "category" | "price";

interface CompetitionBadgeProps {
    variant: BadgeVariant;
    label: string;
}

// Module-level style map — never recreated
const BADGE_STYLES: Record<BadgeVariant, string> = {
    solo: "bg-primary-light text-primary-dark border border-primary-soft/40",
    team: "bg-primary-light text-primary-dark border border-primary-soft/40",
    open: "bg-green-50 text-green-700 border border-green-200",
    closed: "bg-red-50 text-red-600 border border-red-200",
    registered: "bg-blue-50 text-blue-700 border border-blue-200",
    category: "bg-snow border border-snow-soft text-primary-dark",
    price: "bg-primary-navy text-primary-light border border-primary-dark",
};

const CompetitionBadge = memo(function CompetitionBadge({
    variant,
    label,
}: CompetitionBadgeProps) {
    return (
        <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold font-mono ${BADGE_STYLES[variant]}`}
        >
            {label}
        </span>
    );
});

export default CompetitionBadge;