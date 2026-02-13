import { chatApi, ChatMessage, ChatRoom } from "@/api/ChatApi";
import { create } from "zustand";
import { devtools } from "zustand/middleware";

/* ============================
   STATE
============================ */

interface ChatState {
    room: ChatRoom | null;
    messages: ChatMessage[];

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

export const useChatStore =
    create<ChatState & ChatActions>()(
        devtools((set, get) => ({
            room: null,
            messages: [],
            unreadCount: 0,
            isLoading: false,
            isSending: false,
            error: null,

            /* ============================
               INIT ROOM
            ============================ */
            initChat: async () => {
                try {
                    const room = await chatApi.getMyRoom();
                    set({ room });
                } catch (error: any) {
                    set({ error: error.message });
                }
            },

            /* ============================
               FETCH MESSAGES
            ============================ */
            fetchMessages: async (page = 1) => {
                const room = get().room;
                if (!room) return;

                set({ isLoading: true });

                try {
                    const data = await chatApi.getMessages(room._id, page);

                    set({
                        messages:
                            page === 1
                                ? data.messages
                                : [...data.messages, ...get().messages],
                        isLoading: false,
                    });
                } catch (error: any) {
                    set({ error: error.message, isLoading: false });
                }
            },

            /* ============================
               SEND MESSAGE (Optimistic)
            ============================ */
            sendMessage: async (message) => {
                if (!message.trim()) return;

                set({ isSending: true });

                try {
                    const chat = await chatApi.sendMessage(message);

                    set((state) => ({
                        messages: [...state.messages, chat],
                        isSending: false,
                    }));
                } catch (error: any) {
                    set({ error: error.message, isSending: false });
                }
            },

            /* ============================
               REALTIME INSERT
            ============================ */
            addRealtimeMessage: (message) => {
                const exists = get().messages.find(
                    (m) => m._id === message._id
                );
                if (exists) return;

                set((state) => ({
                    messages: [...state.messages, message],
                }));
            },

            /* ============================
               MARK READ
            ============================ */
            markAsRead: async () => {
                const room = get().room;
                if (!room) return;

                try {
                    await chatApi.markAsRead(room._id);
                    set({ unreadCount: 0 });
                } catch (error: any) {
                    set({ error: error.message });
                }
            },

            fetchUnreadCount: async () => {
                try {
                    const count = await chatApi.getUnreadCount();
                    set({ unreadCount: count });
                } catch (error: any) {
                    set({ error: error.message });
                }
            },
        }))
    );
