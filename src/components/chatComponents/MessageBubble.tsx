import { memo, useMemo } from "react";
import type { ChatMessage } from "@/api/ChatApi";

interface MessageBubbleProps {
    message: ChatMessage;
    isMine: boolean;
    isFirstInGroup: boolean;
    isLastInGroup: boolean;
}

const timeFmt = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
});

const MessageBubble = memo(function MessageBubble({
    message,
    isMine,
    isFirstInGroup,
    isLastInGroup,
}: MessageBubbleProps) {
    const time = useMemo(
        () => timeFmt.format(new Date(message.createdAt)),
        [message.createdAt],
    );

    // WhatsApp-style rounding: one corner clipped toward the tail
    const bubbleRadius = isMine
        ? `rounded-2xl ${isLastInGroup ? "rounded-br-sm" : ""}`
        : `rounded-2xl ${isLastInGroup ? "rounded-bl-sm" : ""}`;

    return (
        <div className={`flex ${isMine ? "justify-end" : "justify-start"} ${isFirstInGroup ? "mt-3" : "mt-0.5"}`}>
            {/* Left spacer / avatar for received */}
            {!isMine && (
                <div className="w-7 shrink-0 self-end mr-1.5">
                    {isLastInGroup && (
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-dark to-primary flex items-center justify-center text-white text-[10px] font-bold">
                            A
                        </div>
                    )}
                </div>
            )}

            {/* Bubble */}
            <div
                className={`
          relative max-w-[70%] px-3.5 py-2.5 text-sm leading-relaxed
          ${bubbleRadius}
          ${isMine
                        ? "bg-primary-navy text-white"
                        : "bg-white text-primary-navy border border-snow-soft shadow-sm"
                    }
        `}
            >
                <p className="whitespace-pre-wrap break-words">{message.message}</p>

                {/* Timestamp + tick */}
                <div
                    className={`flex items-center gap-1 mt-1 ${isMine ? "justify-end" : "justify-start"
                        }`}
                >
                    <span
                        className={`text-[10px] font-mono ${isMine ? "text-white/60" : "text-primary-soft"
                            }`}
                    >
                        {time}
                    </span>
                    {isMine && (
                        <svg
                            width="14"
                            height="10"
                            viewBox="0 0 16 11"
                            fill="none"
                            aria-hidden="true"
                            className="opacity-60"
                        >
                            {/* Double tick (delivered) */}
                            <path
                                d="M1 5.5L5 9.5L11 2"
                                stroke="white"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M5 5.5L9 9.5L15 2"
                                stroke="white"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    )}
                </div>
            </div>
        </div>
    );
});

export default MessageBubble;