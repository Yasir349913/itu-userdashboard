import { memo, useMemo } from "react";
import type { Registration } from "@/api/CompetitionApi";

interface StatsBarProps {
    registrations: Registration[];
    total: number;
}

const STATS = [
    { key: "total", label: "Total", icon: "🏆", border: "border-primary-soft/40" },
    { key: "pending", label: "Pending", icon: "🕐", border: "border-yellow-200" },
    { key: "approved", label: "Approved", icon: "✅", border: "border-green-200" },
    { key: "rejected", label: "Rejected", icon: "❌", border: "border-red-200" },
] as const;

const StatsBar = memo(function StatsBar({ registrations, total }: StatsBarProps) {
    const counts = useMemo(() => ({
        total,
        pending: registrations.filter((r) => r.status === "pending").length,
        approved: registrations.filter((r) => r.status === "approved").length,
        rejected: registrations.filter((r) => r.status === "rejected").length,
    }), [registrations, total]);

    return (
        <div className="grid grid-cols-4 gap-4">
            {STATS.map(({ key, label, icon, border }) => (
                <div key={key} className={`bg-white rounded-2xl border shadow-sm p-4 flex flex-col gap-1 ${border}`}>
                    <span className="text-xl">{icon}</span>
                    <p className="text-2xl font-bold text-primary-navy mt-1">{counts[key]}</p>
                    <p className="text-xs font-medium text-primary">{label}</p>
                </div>
            ))}
        </div>
    );
});

export default StatsBar;