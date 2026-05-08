import { useEffect, useRef } from "react";
import { connectSocket } from "@/lib/socket";
import { useChatStore } from "@/store/chat.store";
import { useAuthStore } from "@/store/auth.store";
import { ChatMessage } from "@/api/ChatApi";

const LOG  = (...args: any[]) => console.log ("%c[useChatSocket]", "color:#6366f1;font-weight:bold", ...args);
const WARN = (...args: any[]) => console.warn ("%c[useChatSocket]", "color:#f59e0b;font-weight:bold", ...args);
const ERR  = (...args: any[]) => console.error("%c[useChatSocket]", "color:#ef4444;font-weight:bold", ...args);

export function useChatSocket(roomId?: string) {
    const user = useAuthStore((s) => s.user);
    const addRealtimeMessage = useChatStore((s) => s.addRealtimeMessage);
    const fetchMessages = useChatStore((s) => s.fetchMessages);

    const addMessageRef = useRef(addRealtimeMessage);
    useEffect(() => {
        addMessageRef.current = addRealtimeMessage;
    }, [addRealtimeMessage]);

    useEffect(() => {
        if (!user?._id || !roomId) {
            WARN("Socket not ready — skipping setup", { userId: user?._id ?? "MISSING", roomId: roomId ?? "MISSING" });
            return;
        }

        LOG(`Setting up socket for room="${roomId}" user="${user._id}"`);

        const socket = connectSocket();
        LOG("Socket instance", { id: socket.id, connected: socket.connected });

        let newMessageHandler:     ((data: any) => void) | null = null;
        let supportMessageHandler: ((data: any) => void) | null = null;

        const joinRoom = () => {
            if (!socket.connected) {
                WARN("Socket not connected yet — joinRoom() aborted");
                return;
            }

            LOG(`Emitting join-support-room roomId="${roomId}"`);
            socket.emit("join-support-room", roomId);

            // ── user-to-user DM ───────────────────────────────────────────────
            newMessageHandler = (data: any) => {
                LOG("new-message RAW →", JSON.stringify(data, null, 2));
                addMessageRef.current(normalizeMessage(data, roomId));
            };
            socket.on("new-message", newMessageHandler);

            // ── admin → user support message ──────────────────────────────────
            supportMessageHandler = (data: any) => {
                LOG("support-message RAW →", JSON.stringify(data, null, 2));

                // Backend sends flat object directly (no { message: {...} } wrapper):
                // { _id, sender: "adminId", message: "text", createdAt, roomId }
                const raw = data;

                const rawSenderId =
                    typeof raw?.sender === "object"
                        ? raw?.sender?._id?.toString()
                        : raw?.sender?.toString();
                const currentUserId = user._id?.toString();

                LOG("Sender check →", { rawSenderId, currentUserId, isSelf: rawSenderId === currentUserId });

                if (rawSenderId && rawSenderId === currentUserId) {
                    LOG("Ignoring own message echo");
                    return;
                }

                const normalized = normalizeMessage(raw, roomId);
                LOG("support-message NORMALIZED →", normalized);
                addMessageRef.current(normalized);
            };
            socket.on("support-message", supportMessageHandler);

            LOG("Listeners registered: new-message, support-message");
            fetchMessages(1);
        };

        if (socket.connected) {
            LOG("Already connected — joining immediately");
            joinRoom();
        } else {
            LOG("Not connected yet — waiting for connect event");
        }

        const onConnect    = () => { LOG(`Connected id="${socket.id}"`); joinRoom(); };
        const onDisconnect = (reason: string) => WARN(`Disconnected reason="${reason}"`);
        const onConnectErr = (err: Error) => ERR("Connect error →", err.message);

        socket.on("connect",       onConnect);
        socket.on("disconnect",    onDisconnect);
        socket.on("connect_error", onConnectErr);

        return () => {
            LOG(`Cleaning up room="${roomId}"`);
            socket.off("connect",       onConnect);
            socket.off("disconnect",    onDisconnect);
            socket.off("connect_error", onConnectErr);
            if (newMessageHandler)     socket.off("new-message",     newMessageHandler);
            if (supportMessageHandler) socket.off("support-message", supportMessageHandler);
            if (socket.connected) {
                socket.emit("leave-support-room", roomId);
                LOG(`Left support room="${roomId}"`);
            }
        };
    }, [roomId, user?._id, fetchMessages]);
}

// ─── Normalize backend's flat payload into ChatMessage ───────────────────────
// Backend sends: { _id, sender (ID string), message (text), createdAt, roomId }
function normalizeMessage(raw: any, fallbackRoomId: string): ChatMessage {
    if (!raw?._id) {
        console.warn("%c[useChatSocket]", "color:#f59e0b;font-weight:bold", "normalizeMessage: _id missing →", raw);
    }

    return {
        _id:       raw?._id       || Date.now().toString(),
        chatRoom:  raw?.roomId    || raw?.chatRoom || raw?.supportRoom || fallbackRoomId,
        sender:    raw?.sender    ?? "admin",
        message:   raw?.message   || raw?.text || "",
        createdAt: raw?.createdAt || new Date().toISOString(),
    };
}