import API from "@/config/ApiConfig";
import { AxiosError } from "axios";

/* ============================
   TYPES
============================ */

export interface ChatMessage {
    _id: string;
    sender: {
        _id: string;
        name: string;
        email: string;
        avatar?: string;
    };
    message: string;
    createdAt: string;
}

export interface ChatRoom {
    _id: string;
    user: {
        _id: string;
        name: string;
        email: string;
    };
    unreadByUser: number;
    unreadByAdmin: number;
    lastMessage?: string;
    lastMessageAt?: string;
    isClosed?: boolean;
}

interface ChatHistoryResponse {
    statusCode: number;
    data: {
        messages: ChatMessage[];
        total: number;
        page: number;
        limit: number;
    };
    message: string;
}

/* ============================
   ERROR HANDLER
============================ */

function handleError(error: unknown): never {
    const err = error as AxiosError<any>;
    const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Something went wrong";

    throw new Error(message);
}

/* ============================
   API
============================ */

export const chatApi = {
    async getMyRoom() {
        try {
            const res = await API.get("/chat/my-room");
            return res.data.data.room as ChatRoom;
        } catch (error) {
            handleError(error);
        }
    },

    async getMessages(roomId: string, page = 1, limit = 20) {
        try {
            const res = await API.get<ChatHistoryResponse>(
                `/chat/room/${roomId}`,
                { params: { page, limit } }
            );

            return res.data.data;
        } catch (error) {
            handleError(error);
        }
    },

    async sendMessage(message: string) {
        try {
            const res = await API.post("/chat/send", { message });
            return res.data.data.chat;
        } catch (error) {
            handleError(error);
        }
    },

    async markAsRead(roomId: string) {
        try {
            await API.put(`/chat/${roomId}/read`);
        } catch (error) {
            handleError(error);
        }
    },

    async getUnreadCount() {
        try {
            const res = await API.get("/chat/unread/count");
            return res.data.data.unreadCount as number;
        } catch (error) {
            handleError(error);
        }
    },
};
