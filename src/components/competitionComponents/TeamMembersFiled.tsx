import { memo, useCallback } from "react";
import type { TeamMember } from "@/api/CompetitionApi";

interface TeamMemberFieldsProps {
    members: TeamMember[];
    max: number;
    min: number;
    onChange: (members: TeamMember[]) => void;
    errors: Partial<Record<string, string>>;
    disabled: boolean;
}

const EMPTY_MEMBER: TeamMember = {
    name: "",
    registrationNumber: "",
    phoneNumber: "",
    universityName: "",
};

const MEMBER_FIELDS: { key: keyof TeamMember; label: string; placeholder: string; type?: string }[] = [
    { key: "name", label: "Full Name", placeholder: "Alex Morgan" },
    { key: "registrationNumber", label: "Registration Number", placeholder: "FA21-BCS-001" },
    { key: "phoneNumber", label: "Phone Number", placeholder: "+92 300 1234567", type: "tel" },
    { key: "universityName", label: "University", placeholder: "FAST NUCES" },
];

const TeamMemberFields = memo(function TeamMemberFields({
    members,
    max,
    min,
    onChange,
    errors,
    disabled,
}: TeamMemberFieldsProps) {
    const handleAdd = useCallback(() => {
        if (members.length >= max) return;
        onChange([...members, { ...EMPTY_MEMBER }]);
    }, [members, max, onChange]);

    const handleRemove = useCallback(
        (index: number) => () => {
            onChange(members.filter((_, i) => i !== index));
        },
        [members, onChange],
    );

    const handleFieldChange = useCallback(
        (index: number, field: keyof TeamMember) =>
            (e: React.ChangeEvent<HTMLInputElement>) => {
                const updated = members.map((m, i) =>
                    i === index ? { ...m, [field]: e.target.value } : m,
                );
                onChange(updated);
            },
        [members, onChange],
    );

    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-primary-dark">
                    Team Members
                    <span className="ml-1.5 text-primary-soft font-normal">
                        ({members.length}/{max}, min {min})
                    </span>
                </p>
                {members.length < max && (
                    <button
                        type="button"
                        onClick={handleAdd}
                        disabled={disabled}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-primary-dark
              border border-primary-soft/40 bg-primary-light hover:bg-primary-soft/20 transition-colors
              disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        + Add Member
                    </button>
                )}
            </div>

            {members.length === 0 && (
                <p className="text-xs text-primary-soft text-center py-3 rounded-xl border border-dashed border-snow-soft">
                    No members added yet. Click "Add Member" to begin.
                </p>
            )}

            <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto pr-1">
                {members.map((member, index) => (
                    <div
                        key={index}
                        className="rounded-xl border border-snow-soft bg-snow p-4 flex flex-col gap-3"
                    >
                        {/* Member header */}
                        <div className="flex items-center justify-between">
                            <span className="text-[11px] font-mono font-semibold text-primary-soft tracking-wider">
                                MEMBER {index + 1}
                            </span>
                            <button
                                type="button"
                                onClick={handleRemove(index)}
                                disabled={disabled}
                                className="w-6 h-6 rounded-lg flex items-center justify-center text-xs text-red-400
                  hover:bg-red-50 hover:text-red-600 transition-colors disabled:opacity-30"
                                aria-label={`Remove member ${index + 1}`}
                            >
                                ×
                            </button>
                        </div>

                        {/* 2-col grid of fields */}
                        <div className="grid grid-cols-2 gap-2.5">
                            {MEMBER_FIELDS.map(({ key, label, placeholder, type }) => {
                                const errKey = `teamMembers.${index}.${key}`;
                                return (
                                    <div key={key} className="flex flex-col gap-1">
                                        <label className="text-[10px] font-semibold text-primary-dark tracking-wide">
                                            {label}
                                        </label>
                                        <input
                                            type={type ?? "text"}
                                            value={member[key]}
                                            onChange={handleFieldChange(index, key)}
                                            placeholder={placeholder}
                                            disabled={disabled}
                                            className={`h-9 px-3 rounded-lg border text-xs text-primary-navy bg-white
                        placeholder:text-primary-soft outline-none transition-all
                        focus:border-primary focus:ring-2 focus:ring-primary/10
                        disabled:opacity-50 disabled:cursor-not-allowed
                        ${errors[errKey] ? "border-red-300" : "border-snow-soft"}`}
                                        />
                                        {errors[errKey] && (
                                            <p className="text-[10px] text-red-500">{errors[errKey]}</p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
});

export default TeamMemberFields;