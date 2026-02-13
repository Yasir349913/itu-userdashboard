import { useEffect } from "react";
import { getSocket } from "@/lib/socket";
import { useNotificationStore } from "@/store/notification.store";
import { useAuthStore } from "@/store/auth.store";

export const useNotificationSocket = () => {
    const user = useAuthStore((s) => s.user);
    const addRealtime =
        useNotificationStore((s) => s.addNotificationRealtime);

    useEffect(() => {
        const socket = getSocket();
        if (!socket || !user?._id) return;

        socket.emit("join-user-room", user._id);

        socket.on("notification", (data: any) => {
            addRealtime(data);
        });

        return () => {
            socket.off("notification");
        };
    }, [user?._id]);
};
