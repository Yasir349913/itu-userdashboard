import { io, Socket } from "socket.io-client";

const BASE_URL = "http://localhost:5000"; // 🔥 change if deployed

export let socket: Socket | null = null;

export const connectSocket = () => {
    if (!socket) {
        socket = io(BASE_URL, {
            withCredentials: true,
            transports: ["websocket"],
            reconnectionDelay: 1000,
            reconnection: true,
            reconnectionAttempts: 5,
        });

        socket.on("connect", () => {
            console.log("✅ Socket connected:", socket?.id);
        });

        socket.on("disconnect", () => {
            console.log("❌ Socket disconnected");
        });

        socket.on("connect_error", (error) => {
            console.error("⚠️ Socket connection error:", error);
        });
    }

    return socket;
};

export const getSocket = () => socket;

export const isSocketReady = () => socket?.connected ?? false;

export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};
