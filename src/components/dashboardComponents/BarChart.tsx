import { memo, useMemo } from "react";

interface BarChartProps {
    data: number[];
    labels: readonly string[];
}

const BarChart = memo(function BarChart({ data, labels }: BarChartProps) {
    const max = useMemo(() => Math.max(...data), [data]);

    return (
        <div className="flex items-end gap-1.5 h-24 w-full">
            {data.map((v, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                    <div
                        className="w-full rounded-t-sm transition-all duration-500"
                        style={{
                            height: `${(v / max) * 80}px`,
                            background:
                                v === max
                                    ? "linear-gradient(to top, #3F5F7F, #6F93B8)"
                                    : "linear-gradient(to top, #CFE6F7, #A9C7E3)",
                        }}
                    />
                    <span className="text-[9px] font-mono text-primary">
                        {labels[i]}
                    </span>
                </div>
            ))}
        </div>
    );
});

export default BarChart;