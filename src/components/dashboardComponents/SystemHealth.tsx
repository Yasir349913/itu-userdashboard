import { memo } from "react";

interface HealthMetric {
    label: string;
    val: string;
    pct: number;
}

// Module-level constant — never recreated
const HEALTH_METRICS: HealthMetric[] = [
    { label: "API Latency", val: "42ms", pct: 88 },
    { label: "DB Load", val: "34%", pct: 34 },
    { label: "Cache Hit", val: "97.4%", pct: 97 },
    { label: "Error Rate", val: "0.02%", pct: 2 },
];

const SystemHealth = memo(function SystemHealth() {
    return (
        <div className="bg-white rounded-2xl p-5 border border-snow-soft shadow-sm">
            <p className="text-[10px] font-mono tracking-widest text-primary mb-4">
                SYSTEM HEALTH
            </p>

            <div className="grid grid-cols-4 gap-5">
                {HEALTH_METRICS.map((m) => (
                    <div key={m.label} className="flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-primary-dark">{m.label}</span>
                            <span className="text-[11px] font-mono text-primary">{m.val}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-snow-soft overflow-hidden">
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-primary-soft to-primary transition-all duration-700"
                                style={{ width: `${m.pct}%` }}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
});

export default SystemHealth;