import { memo, useCallback, useState } from "react";

export interface FilterState {
    search: string;
    sort: string;
    type: "" | "solo" | "team";
}

interface SearchFilterBarProps {
    value: FilterState;
    onChange: (next: FilterState) => void;
}

// Module-level sort options
const SORT_OPTIONS = [
    { value: "eventDate", label: "Soonest" },
    { value: "-eventDate", label: "Latest" },
    { value: "title", label: "A → Z" },
    { value: "-title", label: "Z → A" },
    { value: "price", label: "Price ↑" },
    { value: "-price", label: "Price ↓" },
] as const;

const TYPE_OPTIONS = [
    { value: "" as const, label: "All" },
    { value: "solo" as const, label: "Solo" },
    { value: "team" as const, label: "Team" },
];

const SearchFilterBar = memo(function SearchFilterBar({
    value,
    onChange,
}: SearchFilterBarProps) {
    const handleSearch = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            onChange({ ...value, search: e.target.value });
        },
        [value, onChange],
    );

    const handleSort = useCallback(
        (e: React.ChangeEvent<HTMLSelectElement>) => {
            onChange({ ...value, sort: e.target.value });
        },
        [value, onChange],
    );

    const handleType = useCallback(
        (type: FilterState["type"]) => () => {
            onChange({ ...value, type });
        },
        [value, onChange],
    );

    return (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Search */}
            <div className="relative flex-1">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-primary-soft text-sm pointer-events-none">
                    🔍
                </span>
                <input
                    type="text"
                    value={value.search}
                    onChange={handleSearch}
                    placeholder="Search competitions…"
                    className="w-full h-10 pl-9 pr-4 rounded-xl border border-snow-soft bg-white text-sm text-primary-navy placeholder:text-primary-soft
            outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
                />
            </div>

            {/* Type filter pills */}
            <div className="flex gap-1 p-1 rounded-xl bg-snow border border-snow-soft shrink-0">
                {TYPE_OPTIONS.map((opt) => (
                    <button
                        key={opt.value}
                        onClick={handleType(opt.value)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 ${value.type === opt.value
                            ? "bg-white text-primary-dark shadow-sm"
                            : "text-primary-soft hover:text-primary-dark"
                            }`}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>

            {/* Sort */}
            <select
                value={value.sort}
                onChange={handleSort}
                className="h-10 px-3 rounded-xl border border-snow-soft bg-white text-xs font-semibold text-primary-dark
          outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all cursor-pointer shrink-0"
            >
                {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
        </div>
    );
});

export default SearchFilterBar;