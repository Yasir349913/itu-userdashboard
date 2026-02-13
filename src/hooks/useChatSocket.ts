import { useEffect } from "react";
import { getSocket } from "@/lib/socket";
import { useChatStore } from "@/store/chat.store";
import { useAuthStore } from "@/store/auth.store";

export const useChatSocket = (roomId?: string) => {
    const user = useAuthStore((s) => s.user);
    const addRealtimeMessage =
        useChatStore((s) => s.addRealtimeMessage);

    useEffect(() => {
        const socket = getSocket();
        if (!socket || !user?._id || !roomId) return;

        // Join chat room
        socket.emit("join-chat-room", roomId);

        // Listen for incoming messages
        socket.on("chat-message", (message) => {
            addRealtimeMessage(message);
        });

        return () => {
            socket.emit("leave-chat-room", roomId);
            socket.off("chat-message");
        };
    }, [roomId, user?._id]);
};
