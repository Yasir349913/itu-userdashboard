import { memo } from "react";

interface ChatHeaderProps {
    unreadCount: number;
    isClosed: boolean;
}

const ChatHeader = memo(function ChatHeader({
    unreadCount,
    isClosed,
}: ChatHeaderProps) {
    return (
        <div className="flex items-center gap-3 px-5 py-4 bg-white border-b border-snow-soft shrink-0">
            {/* Admin avatar */}
            <div className="relative shrink-0">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-dark to-primary flex items-center justify-center text-white font-bold text-sm">
                    A
                </div>
                {/* Online dot */}
                {!isClosed && (
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-green-400 border-2 border-white" />
                )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-primary-navy">Support Admin</p>
                <p className="text-xs text-primary-soft">
                    {isClosed ? "Chat closed" : "Online"}
                </p>
            </div>

            {/* Unread badge */}
            {unreadCount > 0 && (
                <span className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                    {unreadCount > 9 ? "9+" : unreadCount}
                </span>
            )}

            {/* Status pill */}
            <span
                className={`text-[10px] font-mono font-semibold px-2.5 py-1 rounded-full shrink-0 ${isClosed
                    ? "bg-red-50 text-red-500 border border-red-200"
                    : "bg-green-50 text-green-600 border border-green-200"
                    }`}
            >
                {isClosed ? "Closed" : "Active"}
            </span>
        </div>
    );
});

export default ChatHeader;