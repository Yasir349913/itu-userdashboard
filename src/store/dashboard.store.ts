import { AdminDashboardStats, dashboardApi, UserDashboardStats } from "@/api/DashboardApi";
import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface DashboardState {
    userStats: UserDashboardStats | null;
    adminStats: AdminDashboardStats | null;
    // ✅ Alag alag loading — ek dusre ko block nahi karenge
    isUserLoading: boolean;
    isAdminLoading: boolean;
    // Legacy alias — UserDashboard component isLoading use karta hai
    isLoading: boolean;
    error: string | null;
}

interface DashboardActions {
    fetchUserStats: () => Promise<void>;
    fetchAdminStats: () => Promise<void>;
    clearError: () => void;
    reset: () => void;
}

export const useDashboardStore =
    create<DashboardState & DashboardActions>()(
        devtools((set, get) => ({
            userStats: null,
            adminStats: null,
            isUserLoading: false,
            isAdminLoading: false,
            isLoading: false,
            error: null,

            fetchUserStats: async () => {
                if (get().isUserLoading) return;
                // ✅ isLoading bhi set karo — UserDashboard component ke liye
                set({ isUserLoading: true, isLoading: true, error: null });
                try {
                    const stats = await dashboardApi.getUserStats();
                    set({ userStats: stats, isUserLoading: false, isLoading: false });
                } catch (error: any) {
                    set({ error: error.message, isUserLoading: false, isLoading: false });
                }
            },

            fetchAdminStats: async () => {
                if (get().isAdminLoading) return;
                set({ isAdminLoading: true, error: null });
                try {
                    const stats = await dashboardApi.getAdminStats();
                    set({ adminStats: stats, isAdminLoading: false });
                } catch (error: any) {
                    set({ error: error.message, isAdminLoading: false });
                }
            },

            clearError: () => set({ error: null }),

            reset: () => set({
                userStats: null,
                adminStats: null,
                isUserLoading: false,
                isAdminLoading: false,
                isLoading: false,
                error: null,
            }),
        }))
    );