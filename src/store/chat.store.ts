import { chatApi, ChatMessage, ChatRoom } from "@/api/ChatApi";
import { create } from "zustand";
import { devtools } from "zustand/middleware";

const LOG = (...args: any[]) =>
    console.log("%c[chat.store]", "color:#10b981;font-weight:bold", ...args);
const WARN = (...args: any[]) =>
    console.warn("%c[chat.store]", "color:#f59e0b;font-weight:bold", ...args);
const ERR = (...args: any[]) =>
    console.error("%c[chat.store]", "color:#ef4444;font-weight:bold", ...args);

/* ============================
   STATE
============================ */
interface ChatState {
    room: ChatRoom | null;
    messages: ChatMessage[];
    total: number;
    unreadCount: number;
    isLoading: boolean;
    isSending: boolean;
    error: string | null;
}

/* ============================
   ACTIONS
============================ */
interface ChatActions {
    initChat: () => Promise<void>;
    fetchMessages: (page?: number) => Promise<void>;
    sendMessage: (message: string) => Promise<void>;
    addRealtimeMessage: (message: ChatMessage) => void;
    markAsRead: () => Promise<void>;
    fetchUnreadCount: () => Promise<void>;
}

/* ============================
   STORE
============================ */
export const useChatStore = create<ChatState & ChatActions>()(
    devtools((set, get) => ({
        room: null,
        messages: [],
        total: 0,
        unreadCount: 0,
        isLoading: false,
        isSending: false,
        error: null,

        /* ============================
           INIT ROOM
        ============================ */
        initChat: async () => {
            LOG("initChat() called");
            try {
                const room = await chatApi.getMyRoom();
                LOG("initChat() → room fetched →", { roomId: room?._id, isClosed: room?.isClosed });
                set({ room });
            } catch (error: any) {
                const errorMsg = error?.message?.toLowerCase() || "";
                if (
                    errorMsg.includes("chat room not found") ||
                    errorMsg.includes("not found")
                ) {
                    LOG("initChat() → no room exists yet (404), setting room=null");
                    set({ room: null, error: null });
                    return;
                }
                ERR("initChat() → unexpected error →", error.message);
                set({ error: error.message });
            }
        },

        /* ============================
           FETCH MESSAGES
        ============================ */
        fetchMessages: async (page = 1) => {
            const room = get().room;
            if (!room) {
                WARN("fetchMessages() → aborted, room is null");
                return;
            }
            LOG(`fetchMessages() → page=${page}, roomId="${room._id}"`);
            set({ isLoading: true });
            try {
                const data = await chatApi.getMessages(room._id, page);
                LOG(`fetchMessages() → received ${data.messages.length} messages, total=${data.total}`);

                const nextMessages =
                    page === 1
                        ? data.messages
                        : [...data.messages, ...get().messages];

                LOG(`fetchMessages() → setting ${nextMessages.length} messages in store`);
                set({
                    messages: nextMessages,
                    total: data.total,
                    isLoading: false,
                });
            } catch (error: any) {
                ERR("fetchMessages() → error →", error.message);
                set({ error: error.message, isLoading: false });
            }
        },

        /* ============================
           SEND MESSAGE
        ============================ */
        sendMessage: async (message) => {
            if (!message.trim()) {
                WARN("sendMessage() → aborted, empty message");
                return;
            }
            LOG(`sendMessage() → sending: "${message.slice(0, 60)}${message.length > 60 ? "…" : ""}"`);
            set({ isSending: true });

            try {
                let room = get().room;
                if (!room) {
                    LOG("sendMessage() → room is null, attempting getMyRoom()");
                    try {
                        room = await chatApi.getMyRoom();
                        LOG("sendMessage() → room fetched →", room?._id);
                        set({ room });
                    } catch (roomError: any) {
                        if (!roomError?.message?.toLowerCase().includes("not found")) {
                            ERR("sendMessage() → room fetch error →", roomError.message);
                            set({ error: roomError.message, isSending: false });
                            return;
                        }
                        LOG("sendMessage() → room still not found, will be created by sendMessage API");
                    }
                }

                const chat = await chatApi.sendMessage(message);
                LOG("sendMessage() → API response →", JSON.stringify(chat, null, 2));

                const exists = get().messages.some((m) => m._id === chat._id);
                if (exists) {
                    LOG("sendMessage() → message already in store (socket echo arrived first), skipping insert");
                } else {
                    LOG("sendMessage() → appending message to store");
                    set((s) => ({ messages: [...s.messages, chat] }));
                }

                if (!get().room) {
                    LOG("sendMessage() → room still null after send, fetching fresh room");
                    try {
                        const freshRoom = await chatApi.getMyRoom();
                        LOG("sendMessage() → fresh room fetched →", freshRoom?._id);
                        set({ room: freshRoom });
                    } catch (e) {
                        WARN("sendMessage() → still could not fetch room after send");
                    }
                }

                set({ isSending: false });
                LOG("sendMessage() → done");
            } catch (error: any) {
                ERR("sendMessage() → error →", error.message, error);
                set({ error: error.message, isSending: false });
            }
        },

        /* ============================
           REALTIME INSERT
        ============================ */
        addRealtimeMessage: (message) => {
            LOG("addRealtimeMessage() → incoming →", JSON.stringify(message, null, 2));

            set((state) => {
                const exists = state.messages.some((m) => m._id === message._id);
                if (exists) {
                    LOG("addRealtimeMessage() → DUPLICATE detected by _id, skipping →", message._id);
                    return state;
                }

                LOG(`addRealtimeMessage() → inserting. Store will have ${state.messages.length + 1} messages`);
                return { messages: [...state.messages, message] };
            });
        },

        /* ============================
           MARK READ
        ============================ */
        markAsRead: async () => {
            const room = get().room;
            if (!room) {
                WARN("markAsRead() → aborted, room is null");
                return;
            }
            LOG(`markAsRead() → roomId="${room._id}"`);
            try {
                await chatApi.markAsRead(room._id);
                LOG("markAsRead() → success, setting unreadCount=0");
                set({ unreadCount: 0 });
            } catch (error: any) {
                ERR("markAsRead() → error →", error.message);
                set({ error: error.message });
            }
        },

        fetchUnreadCount: async () => {
            LOG("fetchUnreadCount() → called");
            try {
                const count = await chatApi.getUnreadCount();
                LOG("fetchUnreadCount() → count =", count);
                set({ unreadCount: count });
            } catch (error: any) {
                ERR("fetchUnreadCount() → error →", error.message);
                set({ error: error.message });
            }
        },
    }))
);