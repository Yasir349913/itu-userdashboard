import { memo, useState, useCallback } from "react";

const DangerZone = memo(function DangerZone() {
    const [confirming, setConfirming] = useState(false);

    const handleOpen = useCallback(() => setConfirming(true), []);
    const handleClose = useCallback(() => setConfirming(false), []);

    return (
        <div className="bg-white rounded-2xl border border-red-100 shadow-sm p-6 flex flex-col gap-4">
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-red-50">
                <div>
                    <h3 className="text-base font-bold text-red-700">Danger Zone</h3>
                    <p className="text-xs text-red-400 mt-0.5">
                        Irreversible actions. Proceed with caution.
                    </p>
                </div>
                <span className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center text-lg shrink-0">
                    ⚠️
                </span>
            </div>

            {/* Delete account row */}
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-semibold text-primary-navy">Delete Account</p>
                    <p className="text-xs text-primary-soft mt-0.5">
                        Permanently deletes your account and all associated data.
                    </p>
                </div>

                {!confirming ? (
                    <button
                        onClick={handleOpen}
                        className="px-4 py-2 rounded-xl text-sm font-semibold text-red-600 border border-red-200 bg-red-50 hover:bg-red-100 transition-colors shrink-0"
                    >
                        Delete Account
                    </button>
                ) : (
                    <div className="flex items-center gap-2 shrink-0">
                        <p className="text-xs text-red-600 font-medium">Are you sure?</p>
                        <button
                            onClick={handleClose}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-primary-dark border border-snow-soft hover:bg-snow transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-red-500 hover:bg-red-600 transition-colors"
                        >
                            Yes, Delete
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
});

export default DangerZone;