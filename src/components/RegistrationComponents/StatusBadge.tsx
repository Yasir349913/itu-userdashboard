import { memo } from "react";

type RegistrationStatus = "pending" | "approved" | "rejected" | string;

interface StatusBadgeProps {
    status: RegistrationStatus;
}

const STATUS_CONFIG: Record<string, { label: string; icon: string; className: string }> = {
    pending: { label: "Pending", icon: "🕐", className: "bg-yellow-50 text-yellow-700 border border-yellow-200" },
    approved: { label: "Approved", icon: "✅", className: "bg-green-50  text-green-700  border border-green-200" },
    rejected: { label: "Rejected", icon: "❌", className: "bg-red-50    text-red-600    border border-red-200" },
};

const StatusBadge = memo(function StatusBadge({ status }: StatusBadgeProps) {
    const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold font-mono ${config.className}`}>
            {config.icon} {config.label}
        </span>
    );
});

export default StatusBadge;