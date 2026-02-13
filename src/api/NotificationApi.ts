import API from "@/config/ApiConfig";
import { AxiosError } from "axios";

/* ============================
   TYPES
============================ */

export interface Notification {
    _id: string;
    title: string;
    message: string;
    type: "system" | "competition" | "chat";
    relatedCompetition?: string | null;
    isRead: boolean;
    createdAt: string;
    readAt?: string;
}

interface NotificationListResponse {
    statusCode: number;
    data: {
        notifications: Notification[];
        count?: number;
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
   API METHODS
============================ */

export const notificationApi = {
    async getNotifications(onlyUnread = false) {
        try {
            const res = await API.get<NotificationListResponse>(
                "/notification",
                {
                    params: { onlyUnread },
                }
            );

            return res.data.data.notifications;
        } catch (error) {
            handleError(error);
        }
    },

    async getUnread() {
        try {
            const res = await API.get<NotificationListResponse>(
                "/notification/unread"
            );

            return {
                notifications: res.data.data.notifications,
                count: res.data.data.count,
            };
        } catch (error) {
            handleError(error);
        }
    },

    async markAsRead(id: string) {
        try {
            await API.put(`/notification/${id}/read`);
            return id;
        } catch (error) {
            handleError(error);
        }
    },

    async markAllAsRead() {
        try {
            await API.put("/notification/mark-all/read");
        } catch (error) {
            handleError(error);
        }
    },
};
