import { memo, useCallback } from "react";

export type View = "user" | "admin";

interface ViewToggleProps {
    view: View;
    onChange: (v: View) => void;
}

const ViewToggle = memo(function ViewToggle({ view, onChange }: ViewToggleProps) {
    const handleUser = useCallback(() => onChange("user"), [onChange]);
    const handleAdmin = useCallback(() => onChange("admin"), [onChange]);

    return (
        <div className="flex gap-1 p-1 rounded-xl bg-snow border border-snow-soft">
            <button
                onClick={handleUser}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all duration-200 ${view === "user"
                        ? "bg-white text-primary-dark shadow-sm"
                        : "text-primary-soft hover:text-primary-dark"
                    }`}
            >
                User
            </button>
            <button
                onClick={handleAdmin}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all duration-200 ${view === "admin"
                        ? "bg-white text-primary-dark shadow-sm"
                        : "text-primary-soft hover:text-primary-dark"
                    }`}
            >
                Admin
            </button>
        </div>
    );
});

export default ViewToggle;