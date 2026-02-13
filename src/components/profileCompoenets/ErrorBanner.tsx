import { useUserStore } from "@/store/user.store";
import { memo, useCallback } from "react";

const ErrorBanner = memo(function ErrorBanner() {
    const error = useUserStore((s) => s.error);
    const clearError = useUserStore((s) => s.clearError);

    const handleDismiss = useCallback(() => clearError(), [clearError]);

    if (!error) return null;

    return (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            <span className="text-base shrink-0">⚠️</span>
            <p className="flex-1">{error}</p>
            <button
                onClick={handleDismiss}
                className="shrink-0 w-6 h-6 rounded-lg flex items-center justify-center hover:bg-red-100 transition-colors text-red-400 hover:text-red-600 font-bold"
                aria-label="Dismiss error"
            >
                ×
            </button>
        </div>
    );
});

export default ErrorBanner;