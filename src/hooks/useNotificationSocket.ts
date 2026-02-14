import { useEffect } from "react";
import { getSocket } from "@/lib/socket";
import { useNotificationStore } from "@/store/notification.store";
import { useAuthStore } from "@/store/auth.store";

export const useNotificationSocket = () => {
    const user = useAuthStore((s) => s.user);
    const addRealtime =
        useNotificationStore((s) => s.addNotificationRealtime);
    const fetchUnreadCount =
        useNotificationStore((s) => s.fetchUnreadCount);

    useEffect(() => {
        const socket = getSocket();
        if (!socket || !user?._id) {
            console.log("⚠️ Socket not ready or user not found", { socket: !!socket, userId: user?._id });
            return;
        }

        // Wait for socket connection before joining room
        const joinRoom = () => {
            console.log("✅ Joining user notification room:", user._id);
            socket.emit("join-user-room", user._id);

            // Re-fetch unread count on reconnection to sync any missed notifications
            fetchUnreadCount();
        };

        if (socket.connected) {
            joinRoom();
        } else {
            socket.on("connect", joinRoom);
        }

        // Listen for notifications
        const handleNotification = (data: any) => {
            console.log("🔔 New notification received:", data);
            addRealtime(data);
        };

        socket.on("notification", handleNotification);

        return () => {
            console.log("🔌 Cleaning up notification socket");
            socket.off("notification", handleNotification);
            socket.off("connect", joinRoom);
        };
    }, [user?._id, addRealtime, fetchUnreadCount]);
};
