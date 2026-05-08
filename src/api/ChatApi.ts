import API from "@/config/ApiConfig";
import { AxiosError } from "axios";

/* ============================
   TYPES
============================ */

export interface ChatSender {
    _id: string;
    name: string;
    email?: string;
    avatar?: string;
}

export interface ChatMessage {
    _id: string;
    chatRoom: string;
    sender: ChatSender | string;
    message: string;
    createdAt: string;
}

export interface ChatRoom {
    _id: string;
    user: { _id: string; name: string; email: string };
    lastMessage?: string;
    lastMessageBy?: string;
    lastMessageAt?: string;
    unreadByUser: number;
    unreadByAdmin: number;
    isClosed: boolean;
    createdAt: string;
}

interface RoomResponse {
    statusCode: number;
    data: { room: ChatRoom };
    message: string;
}

interface MessagesResponse {
    statusCode: number;
    data: {
        messages: ChatMessage[];
        total: number;
        page: number;
        limit: number;
    };
    message: string;
}

interface SendMessageResponse {
    statusCode: number;
    data: { chat: ChatMessage };
    message: string;
}

interface UnreadResponse {
    statusCode: number;
    data: { unreadCount: number };
    message: string;
}

/* ============================
   ERROR HANDLER
============================ */

function handleApiError(error: unknown): never {
    const axiosError = error as AxiosError<any>;
    const status = axiosError.response?.status;

    // Construct meaningful error message based on response data or status
    let message: string;

    if (axiosError.response?.data?.message) {
        message = axiosError.response.data.message;
    } else if (axiosError.response?.data?.error) {
        message = axiosError.response.data.error;
    } else if (status === 404) {
        message = "Chat room not found";
    } else if (status === 403) {
        message = "Access denied";
    } else if (status === 500) {
        message = "Server error";
    } else if (axiosError.message) {
        message = axiosError.message;
    } else {
        message = `Error (${status || 'unknown'})`;
    }

    throw new Error(message);
}

/* ============================
   CHAT API
============================ */

export const chatApi = {
    async getMyRoom(): Promise<ChatRoom> {
        try {
            const res = await API.get<RoomResponse>("/support/my-room"); // ✅
            return res.data.data.room;
        } catch (error) {
            handleApiError(error);
        }
    },

    async getMessages(roomId: string, page = 1, limit = 20) {
        try {
            const res = await API.get<MessagesResponse>(`/support/room/${roomId}/messages`, { // ✅
                params: { page, limit },
            });
            return res.data.data;
        } catch (error) {
            handleApiError(error);
        }
    },

    async sendMessage(message: string): Promise<ChatMessage> {
        try {
            const res = await API.post<SendMessageResponse>("/support/send", { message }); // ✅
            return res.data.data.chat;
        } catch (error) {
            handleApiError(error);
        }
    },

    async markAsRead(roomId: string): Promise<void> {
        try {
            await API.put(`/support/room/${roomId}/read`); // ✅ PUT not GET
        } catch (error) {
            handleApiError(error);
        }
    },

    async getUnreadCount(): Promise<number> {
        try {
            const res = await API.get<UnreadResponse>("/support/unread/count"); // ✅
            return res.data.data.unreadCount;
        } catch (error) {
            handleApiError(error);
        }
    },
};