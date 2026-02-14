import {
    memo,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import type { ChatMessage } from "@/api/ChatApi";
import MessageBubble from "./MessageBubble";
import DateDivider from "./DateDivider";

interface MessageListProps {
    messages: ChatMessage[];
    currentUserId: string;
    isLoading: boolean;
    total: number;
    onLoadMore: () => void;
}

// Group messages: same sender + within 2 minutes = same group
function groupMessages(messages: ChatMessage[]) {
    type GroupItem =
        | { type: "divider"; date: string; key: string }
        | {
            type: "message";
            message: ChatMessage;
            isMine: boolean;
            isFirstInGroup: boolean;
            isLastInGroup: boolean;
            key: string;
        };

    return (currentUserId: string): GroupItem[] => {
        const items: GroupItem[] = [];
        let lastDate = "";

        for (let i = 0; i < messages.length; i++) {
            const msg = messages[i];
            const prev = messages[i - 1];
            const next = messages[i + 1];

            // Date divider
            const msgDate = new Date(msg.createdAt).toDateString();
            if (msgDate !== lastDate) {
                items.push({ type: "divider", date: msg.createdAt, key: `div-${msg.createdAt}` });
                lastDate = msgDate;
            }

            const isMine = typeof msg.sender === "string"
                ? msg.sender === currentUserId
                : msg.sender._id === currentUserId;

            const prevSenderId = prev
                ? typeof prev.sender === "string" ? prev.sender : prev.sender._id
                : null;
            const nextSenderId = next
                ? typeof next.sender === "string" ? next.sender : next.sender._id
                : null;
            const currSenderId = typeof msg.sender === "string" ? msg.sender : msg.sender._id;

            const withinMinutes = (a: ChatMessage, b: ChatMessage) => {
                const diff = Math.abs(
                    new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
                );
                return diff < 2 * 60 * 1000;
            };

            const isFirstInGroup =
                prevSenderId !== currSenderId ||
                !prev ||
                !withinMinutes(prev, msg);

            const isLastInGroup =
                nextSenderId !== currSenderId ||
                !next ||
                !withinMinutes(msg, next);

            items.push({
                type: "message",
                message: msg,
                isMine,
                isFirstInGroup,
                isLastInGroup,
                key: msg._id,
            });
        }

        return items;
    };
}

const SCROLL_THRESHOLD = 80; // px from bottom — auto-scroll if within this

const MessageList = memo(function MessageList({
    messages,
    currentUserId,
    isLoading,
    total,
    onLoadMore,
}: MessageListProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const bottomRef = useRef<HTMLDivElement>(null);
    const prevLengthRef = useRef(messages.length);
    const [atBottom, setAtBottom] = useState(true);
    const [showScrollBtn, setShowScrollBtn] = useState(false);

    const grouped = useMemo(
        () => groupMessages(messages)(currentUserId),
        [messages, currentUserId],
    );

    const hasMore = messages.length < total;

    // Auto-scroll to bottom when new message arrives (only if already near bottom)
    useEffect(() => {
        const wasAtBottom = atBottom;
        const added = messages.length > prevLengthRef.current;
        prevLengthRef.current = messages.length;

        if (added && wasAtBottom) {
            bottomRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages.length, atBottom]);

    // Initial scroll to bottom
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "instant" });
    }, []);

    const handleScroll = useCallback(() => {
        const el = containerRef.current;
        if (!el) return;

        const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
        const isNearBottom = distFromBottom <= SCROLL_THRESHOLD;

        setAtBottom(isNearBottom);
        setShowScrollBtn(!isNearBottom);

        // Load more when scrolled to top
        if (el.scrollTop === 0 && hasMore && !isLoading) {
            onLoadMore();
        }
    }, [hasMore, isLoading, onLoadMore]);

    const scrollToBottom = useCallback(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, []);

    return (
        <div className="relative h-full overflow-hidden">
            {/* Scrollable message area */}
            <div
                ref={containerRef}
                onScroll={handleScroll}
                className="h-full overflow-y-auto px-4 py-2"
                style={{ overscrollBehavior: "contain" }}
            >
                {/* Load more indicator */}
                {isLoading && (
                    <div className="flex justify-center py-3">
                        <span className="text-xs font-mono text-primary-soft flex items-center gap-2">
                            <span className="w-3 h-3 border-2 border-primary-soft border-t-primary rounded-full animate-spin" />
                            Loading messages…
                        </span>
                    </div>
                )}

                {/* Has more hint */}
                {hasMore && !isLoading && (
                    <div className="flex justify-center py-2">
                        <button
                            onClick={onLoadMore}
                            className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors"
                        >
                            Load older messages ↑
                        </button>
                    </div>
                )}

                {/* Messages */}
                {grouped.map((item) =>
                    item.type === "divider" ? (
                        <DateDivider key={item.key} date={item.date} />
                    ) : (
                        <MessageBubble
                            key={item.key}
                            message={item.message}
                            isMine={item.isMine}
                            isFirstInGroup={item.isFirstInGroup}
                            isLastInGroup={item.isLastInGroup}
                        />
                    ),
                )}

                {/* Scroll anchor */}
                <div ref={bottomRef} className="h-2" />
            </div>

            {/* Scroll-to-bottom FAB */}
            {showScrollBtn && (
                <button
                    onClick={scrollToBottom}
                    className="absolute bottom-4 right-4 w-9 h-9 rounded-full bg-white border border-snow-soft shadow-md
            flex items-center justify-center text-primary hover:border-primary-soft hover:shadow-lg transition-all"
                    aria-label="Scroll to latest"
                >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </button>
            )}
        </div>
    );
});

export default MessageList;