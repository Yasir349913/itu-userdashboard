import { memo, useMemo } from "react";

interface Segment {
    name: string;
    value: number;
    color: string;
}

interface DonutProps {
    segments: Segment[];
}

const Donut = memo(function Donut({ segments }: DonutProps) {
    const paths = useMemo(() => {
        const total = segments.reduce((s, x) => s + x.value, 0);
        const r = 38, cx = 48, cy = 48;
        const toRad = (a: number) => (a * Math.PI) / 180;
        let startAngle = -90;

        return segments.map((seg) => {
            const angle = (seg.value / total) * 360;
            const x1 = cx + r * Math.cos(toRad(startAngle));
            const y1 = cy + r * Math.sin(toRad(startAngle));
            const x2 = cx + r * Math.cos(toRad(startAngle + angle));
            const y2 = cy + r * Math.sin(toRad(startAngle + angle));
            const large = angle > 180 ? 1 : 0;
            const d = `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
            startAngle += angle;
            return { d, color: seg.color };
        });
    }, [segments]);

    return (
        <div className="flex items-center gap-5">
            <svg width={96} height={96} className="shrink-0" aria-hidden="true">
                <circle
                    cx={48} cy={48} r={38}
                    fill="none"
                    stroke="#E6EBF0"
                    strokeWidth={14}
                />
                {paths.map((p, i) => (
                    <path
                        key={i}
                        d={p.d}
                        fill="none"
                        stroke={p.color}
                        strokeWidth={12}
                    />
                ))}
            </svg>

            <div className="flex flex-col gap-2.5">
                {segments.map((seg, i) => (
                    <div key={i} className="flex items-center gap-2">
                        <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ background: seg.color }}
                        />
                        <span className="text-sm text-primary-dark">{seg.name}</span>
                        <span className="ml-auto pl-3 text-sm font-semibold font-mono text-primary-navy">
                            {seg.value}%
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
});

export default Donut;