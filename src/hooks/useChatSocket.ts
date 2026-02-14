import { useEffect, useRef } from "react";
import { connectSocket } from "@/lib/socket";
import { useChatStore } from "@/store/chat.store";
import { useAuthStore } from "@/store/auth.store";

export function useChatSocket(roomId?: string) {
    const user = useAuthStore((s) => s.user);
    const addRealtimeMessage = useChatStore((s) => s.addRealtimeMessage);
    const fetchMessages = useChatStore((s) => s.fetchMessages);

    // Keep a stable ref to avoid stale closures
    const addMessageRef = useRef(addRealtimeMessage);
    useEffect(() => {
        addMessageRef.current = addRealtimeMessage;
    }, [addRealtimeMessage]);

    useEffect(() => {
        if (!user?._id || !roomId) {
            console.log("⚠️ Chat socket not ready", { userId: user?._id, roomId });
            return;
        }

        console.log("🚀 Setting up chat socket for room:", roomId);

        // Ensure socket is initialized (safe to call multiple times)
        const socket = connectSocket();
        let messageHandler: ((message: any) => void) | null = null;

        const joinRoom = () => {
            if (!socket.connected) {
                console.log("⚠️ Socket not connected yet, skipping join");
                return;
            }

            console.log("✅ Joining chat room:", roomId);
            socket.emit("join-chat-room", roomId);

            // Set up message handler
            messageHandler = (message: any) => {
                console.log("💬 New message received:", message);
                addMessageRef.current(message);
            };

            socket.on("new-message", messageHandler);

            // Fetch latest messages
            fetchMessages(1);
        };

        // Join immediately if already connected
        if (socket.connected) {
            joinRoom();
        }

        // Listen for connection (in case socket connects later)
        socket.on("connect", joinRoom);

        // Cleanup
        return () => {
            console.log("🔌 Cleaning up chat socket for room:", roomId);
            socket.off("connect", joinRoom);

            if (messageHandler) {
                socket.off("new-message", messageHandler);
            }

            if (socket.connected) {
                console.log("👋 Leaving chat room:", roomId);
                socket.emit("leave-chat-room", roomId);
            }
        };
    }, [roomId, user?._id, fetchMessages]);
}