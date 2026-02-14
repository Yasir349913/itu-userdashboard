import { chatApi, ChatMessage, ChatRoom } from "@/api/ChatApi";
import { create } from "zustand";
import { devtools } from "zustand/middleware";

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

export const useChatStore =
    create<ChatState & ChatActions>()(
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
                try {
                    const room = await chatApi.getMyRoom();
                    set({ room });
                } catch (error: any) {
                    const errorMsg = error?.message?.toLowerCase() || "";
                    if (errorMsg.includes("chat room not found") || errorMsg.includes("not found")) {
                        // No room yet — this is normal on first signup
                        set({ room: null, error: null });
                        return;
                    }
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
                        total: data.total, // ← ADD THIS LINE
                        isLoading: false,
                    });
                } catch (error: any) {
                    set({ error: error.message, isLoading: false });
                }
            },

            /* ============================
               SEND MESSAGE
            ============================ */
            sendMessage: async (message) => {
                if (!message.trim()) return;

                console.log("📤 Sending message:", message);
                set({ isSending: true });

                try {
                    const chat = await chatApi.sendMessage(message);
                    console.log("✅ Message sent successfully:", chat);

                    // Optimistically add own message immediately
                    // (socket echo will be deduped by the _id check)
                    const state = get();
                    const exists = state.messages.some((m) => m._id === chat._id);

                    if (!exists) {
                        console.log("➕ Adding own message optimistically");
                        set((s) => ({ messages: [...s.messages, chat] }));
                    } else {
                        console.log("⚠️ Message already exists (from socket?)");
                    }

                    // Fetch room if it didn't exist yet
                    if (!get().room) {
                        console.log("🔄 Fetching room...");
                        try {
                            const room = await chatApi.getMyRoom();
                            set({ room });
                        } catch (roomError: any) {
                            if (!roomError?.message?.toLowerCase().includes("not found")) {
                                set({ error: roomError.message });
                            }
                        }
                    }

                    set({ isSending: false });
                } catch (error: any) {
                    console.error("❌ Error sending message:", error);
                    set({ error: error.message, isSending: false });
                }
            },

            /* ============================
               REALTIME INSERT
            ============================ */
            addRealtimeMessage: (message) => {
                console.log("📥 Adding real-time message to store:", message);
                set((state) => {
                    // Check if message already exists
                    const exists = state.messages.some((m) => m._id === message._id);
                    if (exists) {
                        console.log("⚠️ Message already exists, skipping:", message._id);
                        return state;
                    }

                    console.log("✅ Message added to store");
                    return {
                        messages: [...state.messages, message],
                    };
                });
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
