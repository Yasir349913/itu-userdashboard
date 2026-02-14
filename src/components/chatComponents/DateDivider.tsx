import { memo, useMemo } from "react";

interface DateDividerProps {
    date: string; // ISO string
}

const dateFmt = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
});

const DateDivider = memo(function DateDivider({ date }: DateDividerProps) {
    const label = useMemo(() => {
        const d = new Date(date);
        const now = new Date();
        const diff = Math.floor(
            (now.setHours(0, 0, 0, 0) - d.setHours(0, 0, 0, 0)) / 86_400_000,
        );
        if (diff === 0) return "Today";
        if (diff === 1) return "Yesterday";
        return dateFmt.format(new Date(date));
    }, [date]);

    return (
        <div className="flex items-center gap-3 my-4 px-2">
            <div className="flex-1 h-px bg-snow-soft" />
            <span className="text-[10px] font-mono font-semibold text-primary-soft bg-snow px-3 py-1 rounded-full border border-snow-soft">
                {label}
            </span>
            <div className="flex-1 h-px bg-snow-soft" />
        </div>
    );
});

export default DateDivider;