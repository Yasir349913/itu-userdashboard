import { notificationApi, type Notification } from "@/api/NotificationApi";
import { create } from "zustand";
import { devtools } from "zustand/middleware";


/* ============================
   STATE
============================ */

interface NotificationState {
    notifications: Notification[];
    unreadCount: number;

    isLoading: boolean;
    error: string | null;
}

/* ============================
   ACTIONS
============================ */

interface NotificationActions {
    fetchNotifications: () => Promise<void>;
    fetchUnreadCount: () => Promise<void>;

    addNotificationRealtime: (notification: Notification) => void;

    markAsRead: (id: string) => Promise<void>;
    markAllAsRead: () => Promise<void>;

    clearError: () => void;
}

/* ============================
   STORE
============================ */

export const useNotificationStore =
    create<NotificationState & NotificationActions>()(
        devtools((set, get) => ({
            notifications: [],
            unreadCount: 0,
            isLoading: false,
            error: null,

            /* ============================
               FETCH ALL
            ============================ */
            fetchNotifications: async () => {
                set({ isLoading: true, error: null });

                try {
                    const notifications =
                        await notificationApi.getNotifications();

                    const unread = notifications.filter(
                        (n) => !n.isRead
                    ).length;

                    set({
                        notifications,
                        unreadCount: unread,
                        isLoading: false,
                    });
                } catch (error: any) {
                    set({
                        error: error.message,
                        isLoading: false,
                    });
                }
            },

            /* ============================
               FETCH UNREAD COUNT ONLY
            ============================ */
            fetchUnreadCount: async () => {
                try {
                    const { count } =
                        await notificationApi.getUnread();

                    set({ unreadCount: count });
                } catch (error: any) {
                    set({ error: error.message });
                }
            },

            /* ============================
               REALTIME INSERT
            ============================ */
            addNotificationRealtime: (notification) => {
                const exists = get().notifications.find(
                    (n) => n._id === notification._id
                );

                if (exists) return;

                set((state) => ({
                    notifications: [notification, ...state.notifications],
                    unreadCount: state.unreadCount + 1,
                }));
            },

            /* ============================
               MARK SINGLE READ (Optimistic)
            ============================ */
            markAsRead: async (id) => {
                const target = get().notifications.find(
                    (n) => n._id === id
                );

                if (!target || target.isRead) return;

                // Optimistic update
                set((state) => ({
                    notifications: state.notifications.map((n) =>
                        n._id === id ? { ...n, isRead: true } : n
                    ),
                    unreadCount: Math.max(state.unreadCount - 1, 0),
                }));

                try {
                    await notificationApi.markAsRead(id);
                } catch (error: any) {
                    set({ error: error.message });
                }
            },

            /* ============================
               MARK ALL READ
            ============================ */
            markAllAsRead: async () => {
                const unread = get().unreadCount;
                if (unread === 0) return;

                // Optimistic
                set((state) => ({
                    notifications: state.notifications.map((n) => ({
                        ...n,
                        isRead: true,
                    })),
                    unreadCount: 0,
                }));

                try {
                    await notificationApi.markAllAsRead();
                } catch (error: any) {
                    set({ error: error.message });
                }
            },

            clearError: () => set({ error: null }),
        }))
    );
