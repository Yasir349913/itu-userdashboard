import { memo, forwardRef } from "react";

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
    hint?: string;
}

const InputField = memo(
    forwardRef<HTMLInputElement, InputFieldProps>(function InputField(
        { label, error, hint, className = "", ...props },
        ref
    ) {
        return (
            <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-primary-dark tracking-wide">
                    {label}
                </label>

                <input
                    ref={ref}
                    {...props}
                    className={`
            w-full h-11 px-4 rounded-xl border text-sm text-primary-navy bg-snow
            placeholder:text-primary-soft
            outline-none transition-all duration-150
            focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/10
            disabled:opacity-50 disabled:cursor-not-allowed
            ${error ? "border-red-300 bg-red-50 focus:border-red-400 focus:ring-red-100" : "border-snow-soft"}
            ${className}
          `}
                />

                {error && (
                    <p className="text-xs text-red-500 flex items-center gap-1">
                        <span>⚠</span> {error}
                    </p>
                )}
                {hint && !error && (
                    <p className="text-xs text-primary-soft">{hint}</p>
                )}
            </div>
        );
    })
);

export default InputField;