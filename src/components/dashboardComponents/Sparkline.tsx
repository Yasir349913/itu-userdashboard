import { memo, useMemo } from "react";

interface SparklineProps {
    data: number[];
}

const Sparkline = memo(function Sparkline({ data }: SparklineProps) {
    const points = useMemo(() => {
        if (!data.length) {
            return "";
        }
        const w = 80, h = 32, pad = 3;
        const min = Math.min(...data);
        const max = Math.max(...data);
        const range = max - min || 1;
        const denom = Math.max(data.length - 1, 1);
        return data
            .map((v, i) => {
                const x = pad + (i / denom) * (w - pad * 2);
                const y = h - pad - ((v - min) / range) * (h - pad * 2);
                return `${x.toFixed(1)},${y.toFixed(1)}`;
            })
            .join(" ");
    }, [data]);

    return (
        <svg width={80} height={32} aria-hidden="true">
            <polyline
                points={points}
                fill="none"
                stroke="#6F93B8"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
});

export default Sparkline;