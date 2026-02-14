"use client";

import { useEffect, useCallback, useRef } from "react";
import { useShallow } from "zustand/shallow";
import { useChatStore } from "@/store/chat.store";
import { useAuthStore } from "@/store/auth.store";
import { useChatSocket } from "@/hooks/useChatSocket";
import { connectSocket } from "@/lib/socket"; // ← ADD THIS
import ChatHeader from "@/components/chatComponents/ChatHeader";
import ChatSkeleton from "@/components/chatComponents/ChatSkeleton";
import MessageList from "@/components/chatComponents/MessageList";
import MessageInput from "@/components/chatComponents/MessageInput";

const PAGE_LIMIT = 20;

export default function ChatPage() {
    const user = useAuthStore((s) => s.user);

    const {
        room,
        messages,
        isLoading,
        isSending,
        error,
        total,
        initChat,
        fetchMessages,
        sendMessage,
        markAsRead,
    } = useChatStore(
        useShallow((s) => ({
            room: s.room,
            messages: s.messages,
            isLoading: s.isLoading,
            isSending: s.isSending,
            error: s.error,
            total: s.total,
            initChat: s.initChat,
            fetchMessages: s.fetchMessages,
            sendMessage: s.sendMessage,
            markAsRead: s.markAsRead,
        })),
    );

    const pageRef = useRef(1);

    // Initialize socket as early as possible
    useEffect(() => {
        connectSocket();
    }, []);

    // Init room on mount
    useEffect(() => {
        initChat();
    }, [initChat]);

    // Fetch first page once room is known
    useEffect(() => {
        if (!room?._id) return;
        pageRef.current = 1;
        fetchMessages(1);
    }, [room?._id, fetchMessages]);

    // Mark as read on focus
    useEffect(() => {
        if (!room?._id) return;
        markAsRead();
        const onFocus = () => markAsRead();
        window.addEventListener("focus", onFocus);
        return () => window.removeEventListener("focus", onFocus);
    }, [room?._id, markAsRead]);

    // Real-time socket subscription
    useChatSocket(room?._id);

    const handleLoadMore = useCallback(() => {
        if (isLoading) return;
        pageRef.current += 1;
        fetchMessages(pageRef.current);
    }, [isLoading, fetchMessages]);

    const handleSend = useCallback(
        (text: string) => { sendMessage(text); },
        [sendMessage],
    );

    const isInitialLoad = isLoading && messages.length === 0;
    const isClosed = room?.isClosed ?? false;
    const unreadCount = room?.unreadByUser ?? 0;

    return (
        <div className="min-h-screen bg-snow p-7">
            <div className="max-w-2xl mx-auto flex flex-col gap-4">
                <div>
                    <p className="text-[10px] font-mono tracking-widest text-primary mb-1">
                        SUPPORT
                    </p>
                    <h1 className="text-2xl font-bold text-primary-navy">
                        Chat with Admin
                    </h1>
                </div>

                {error && (
                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                        <span className="shrink-0">⚠️</span>
                        <p className="flex-1">{error}</p>
                    </div>
                )}

                <div
                    className="bg-snow-soft rounded-2xl border border-snow-soft overflow-hidden flex flex-col"
                    style={{
                        height: "calc(100vh - 220px)",
                        minHeight: 520,
                        backgroundImage:
                            "radial-gradient(circle at 1px 1px, #E6EBF0 1px, transparent 0)",
                        backgroundSize: "20px 20px",
                    }}
                >
                    {room && (
                        <ChatHeader unreadCount={unreadCount} isClosed={isClosed} />
                    )}

                    {isInitialLoad ? (
                        <div className="flex-1 min-h-0 overflow-hidden bg-white/60">
                            <ChatSkeleton />
                        </div>
                    ) : !room ? (
                        <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 text-center p-8 bg-white/60">
                            <div className="w-14 h-14 rounded-2xl bg-primary-light flex items-center justify-center text-2xl">
                                💬
                            </div>
                            <div>
                                <h3 className="text-base font-bold text-primary-navy">
                                    Start a conversation
                                </h3>
                                <p className="text-sm text-primary-soft mt-1">
                                    Send your first message to connect with support.
                                </p>
                            </div>
                        </div>
                    ) : messages.length === 0 ? (
                        <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 text-center p-8 bg-white/60">
                            <div className="w-14 h-14 rounded-2xl bg-primary-light flex items-center justify-center text-2xl">
                                👋
                            </div>
                            <div>
                                <h3 className="text-base font-bold text-primary-navy">
                                    No messages yet
                                </h3>
                                <p className="text-sm text-primary-soft mt-1">
                                    Type below to send your first message to admin.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-white/60">
                            <MessageList
                                messages={messages}
                                currentUserId={user?._id ?? ""}
                                isLoading={isLoading}
                                total={total} // ← now uses real total from API
                                onLoadMore={handleLoadMore}
                            />
                        </div>
                    )}

                    <MessageInput
                        onSend={handleSend}
                        isSending={isSending}
                        isClosed={isClosed}
                        disabled={false}
                    />
                </div>

                <p className="text-center text-xs font-mono text-primary-soft">
                    Press{" "}
                    <kbd className="px-1.5 py-0.5 rounded bg-snow border border-snow-soft text-primary-dark">
                        Enter
                    </kbd>{" "}
                    to send ·{" "}
                    <kbd className="px-1.5 py-0.5 rounded bg-snow border border-snow-soft text-primary-dark">
                        Shift+Enter
                    </kbd>{" "}
                    for new line
                </p>
            </div>
        </div>
    );
}