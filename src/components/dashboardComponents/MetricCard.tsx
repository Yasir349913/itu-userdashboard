import { memo } from "react";
import Sparkline from "./Sparkline";

interface MetricCardProps {
    title: string;
    value: string;
    sub?: string;
    icon: string;
    trend?: "up" | "down";
    trendLabel?: string;
    sparkData?: number[];
}

const MetricCard = memo(function MetricCard({
    title,
    value,
    sub,
    icon,
    trend,
    trendLabel,
    sparkData,
}: MetricCardProps) {
    return (
        <div className="bg-white rounded-2xl p-5 border border-snow-soft hover:border-primary-soft hover:shadow-md transition-all duration-200 flex flex-col gap-3.5 shadow-sm" >
            {/* Top row */}
            < div className="flex items-center justify-between" >
                <div className="w-9 h-9 rounded-xl bg-snow flex items-center justify-center text-lg" >
                    {icon}
                </div>

                {
                    trend && (
                        <span
                            className={
                                `text-[11px] font-semibold font-mono px-2.5 py-1 rounded-full ${trend === "up"
                                    ? "bg-green-50 text-green-700"
                                    : "bg-red-50 text-red-600"
                                }`
                            }
                        >
                            {trend === "up" ? "↑" : "↓"
                            } {trendLabel}
                        </span>
                    )}
            </div>

            {/* Value */}
            <div>
                <p className="text-2xl font-semibold text-primary-navy tracking-tight" >
                    {value}
                </p>
                < p className="text-sm font-medium text-primary mt-0.5" > {title} </p>
            </div>

            {/* Sub */}
            {sub && <p className="text-xs text-primary-soft -mt-1" > {sub} </p>}

            {/* Sparkline */}
            {
                sparkData && (
                    <div className="mt-auto pt-1" >
                        <Sparkline data={sparkData} />
                    </div>
                )
            }
        </div>
    );
});

export default MetricCard;