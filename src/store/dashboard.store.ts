import { AdminDashboardStats, dashboardApi, UserDashboardStats } from "@/api/DashboardApi";
import { create } from "zustand";
import { devtools } from "zustand/middleware";


/* ============================
   STATE
============================ */

interface DashboardState {
    userStats: UserDashboardStats | null;
    adminStats: AdminDashboardStats | null;

    isLoading: boolean;
    error: string | null;
}

/* ============================
   ACTIONS
============================ */

interface DashboardActions {
    fetchUserStats: () => Promise<void>;
    fetchAdminStats: () => Promise<void>;
    clearError: () => void;
    reset: () => void;
}

/* ============================
   STORE
============================ */

export const useDashboardStore =
    create<DashboardState & DashboardActions>()(
        devtools((set, get) => ({
            userStats: null,
            adminStats: null,
            isLoading: false,
            error: null,

            /* ============================
               USER DASHBOARD
            ============================ */
            fetchUserStats: async () => {
                if (get().isLoading) return;

                set({ isLoading: true, error: null });

                try {
                    const stats = await dashboardApi.getUserStats();

                    set({
                        userStats: stats,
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
               ADMIN DASHBOARD
            ============================ */
            fetchAdminStats: async () => {
                if (get().isLoading) return;

                set({ isLoading: true, error: null });

                try {
                    const stats = await dashboardApi.getAdminStats();

                    set({
                        adminStats: stats,
                        isLoading: false,
                    });
                } catch (error: any) {
                    set({
                        error: error.message,
                        isLoading: false,
                    });
                }
            },

            clearError: () => set({ error: null }),

            reset: () =>
                set({
                    userStats: null,
                    adminStats: null,
                    error: null,
                }),
        }))
    );
