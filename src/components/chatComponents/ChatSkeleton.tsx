import { memo } from "react";

const ChatSkeleton = memo(function ChatSkeleton() {
    // Alternate left/right to mimic real conversation
    const bubbles = [
        { side: "left", w: "w-48" },
        { side: "right", w: "w-36" },
        { side: "left", w: "w-64" },
        { side: "left", w: "w-44" },
        { side: "right", w: "w-52" },
        { side: "right", w: "w-32" },
        { side: "left", w: "w-56" },
        { side: "right", w: "w-40" },
    ] as const;

    return (
        <div className="flex flex-col gap-3 p-4">
            {bubbles.map((b, i) => (
                <div
                    key={i}
                    className={`flex ${b.side === "right" ? "justify-end" : "justify-start"}`}
                    style={{ animationDelay: `${i * 80}ms` }}
                >
                    <div className={`${b.w} h-10 rounded-2xl bg-snow-soft animate-pulse`} />
                </div>
            ))}
        </div>
    );
});

export default ChatSkeleton;