"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { authApi, User } from "@/api/AuthApi";
import { adminAuthApi } from "@/api/AdminAuthApi";

export type AuthUser = User & {
    user_type: "user" | "admin";
};

interface AuthState {
    user: AuthUser | null;
    accessToken: string | null;
    isLoading: boolean;
    error: string | null;
    fieldErrors: Record<string, string>;
    isAuthenticated: boolean;

    _hasHydrated: boolean;
    setHasHydrated: (val: boolean) => void;

    login: (email: string, password: string) => Promise<void>;
    adminLogin: (email: string, password: string) => Promise<void>; // ← admin-only login
    googleLogin: (code: string) => Promise<void>;
    logout: () => Promise<void>;
    register: (formData: FormData) => Promise<void>;
    clearAuth: () => void;
    clearError: () => void;
    clearFieldErrors: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            accessToken: null,
            isLoading: false,
            error: null,
            fieldErrors: {},
            isAuthenticated: false,
            _hasHydrated: false,

            setHasHydrated: (val) => set({ _hasHydrated: val }),

            /* ─── User Register ─────────────────────────── */
            register: async (formData) => {
                set({ isLoading: true, error: null, fieldErrors: {} });
                try {
                    const { user, accessToken } = await authApi.register(formData);
                    set({ user: user as AuthUser, accessToken, isAuthenticated: true, isLoading: false, error: null, fieldErrors: {} });
                } catch (err: any) {
                    if (err.fieldErrors) {
                        set({ fieldErrors: err.fieldErrors, error: null, isLoading: false });
                    } else {
                        set({ error: err.message || "Registration failed", isLoading: false, isAuthenticated: false });
                    }
                }
            },

            /* ─── User Login ────────────────────────────── */
            login: async (email, password) => {
                set({ isLoading: true, error: null, fieldErrors: {} });
                try {
                    const { user, accessToken } = await authApi.login(email, password);
                    set({ user: user as AuthUser, accessToken, isAuthenticated: true, isLoading: false, error: null, fieldErrors: {} });
                } catch (err: any) {
                    set({ error: err.message || "Login failed", isLoading: false, isAuthenticated: false });
                }
            },

            /* ─── Admin Login (uses AdminAuthApi — blocks non-admins) ─── */
            adminLogin: async (email, password) => {
                set({ isLoading: true, error: null, fieldErrors: {} });
                try {
                    const { user, accessToken } = await adminAuthApi.login(email, password);
                    set({ user: user as AuthUser, accessToken, isAuthenticated: true, isLoading: false, error: null, fieldErrors: {} });
                } catch (err: any) {
                    set({ error: err.message || "Login failed", isLoading: false, isAuthenticated: false });
                }
            },

            /* ─── Google Login ──────────────────────────── */
            googleLogin: async (code) => {
                set({ isLoading: true, error: null });
                try {
                    const { user, accessToken } = await authApi.googleLogin(code);
                    set({ user: user as AuthUser, accessToken, isAuthenticated: true, isLoading: false, error: null });
                } catch (err: any) {
                    set({ error: err.message || "Google login failed", isLoading: false });
                }
            },

            /* ─── Logout ────────────────────────────────── */
            logout: async () => {
                try { await authApi.logout(); } finally {
                    set({ user: null, accessToken: null, isAuthenticated: false, error: null, fieldErrors: {} });
                }
            },

            clearAuth: () => set({ user: null, accessToken: null, isAuthenticated: false, error: null, fieldErrors: {} }),
            clearError: () => set({ error: null }),
            clearFieldErrors: () => set({ fieldErrors: {} }),
        }),
        {
            name: "auth-storage",
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                user: state.user,
                accessToken: state.accessToken,
                isAuthenticated: state.isAuthenticated,
            }),
            onRehydrateStorage: () => (state) => {
                state?.setHasHydrated(true);
            },
        }
    )
);