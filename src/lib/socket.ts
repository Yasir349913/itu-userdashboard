import { io, Socket } from "socket.io-client";

const BASE_URL = "http://localhost:5000"; // 🔥 change if deployed

export let socket: Socket | null = null;

export const connectSocket = () => {
    if (!socket) {
        socket = io(BASE_URL, {
            withCredentials: true,
            transports: ["websocket"],
        });
    }

    return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};
