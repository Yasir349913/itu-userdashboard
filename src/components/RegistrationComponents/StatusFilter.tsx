import { memo, useCallback } from "react";

export type StatusFilter = "all" | "pending" | "approved" | "rejected";

interface StatusFilterTabsProps {
    value: StatusFilter;
    onChange: (s: StatusFilter) => void;
}

const TABS: { value: StatusFilter; label: string; icon: string }[] = [
    { value: "all", label: "All", icon: "🏆" },
    { value: "pending", label: "Pending", icon: "🕐" },
    { value: "approved", label: "Approved", icon: "✅" },
    { value: "rejected", label: "Rejected", icon: "❌" },
];

const StatusFilterTabs = memo(function StatusFilterTabs({
    value,
    onChange,
}: StatusFilterTabsProps) {
    const make = useCallback((v: StatusFilter) => () => onChange(v), [onChange]);

    return (
        <div className="flex gap-1 p-1 rounded-xl bg-snow border border-snow-soft w-fit">
            {TABS.map((tab) => (
                <button
                    key={tab.value}
                    onClick={make(tab.value)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-150 ${value === tab.value
                        ? "bg-white text-primary-dark shadow-sm"
                        : "text-primary-soft hover:text-primary-dark"
                        }`}
                >
                    {tab.icon} {tab.label}
                </button>
            ))}
        </div>
    );
});

export default StatusFilterTabs;