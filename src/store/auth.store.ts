import { authApi, User } from "@/api/AuthApi";
import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { connectSocket, disconnectSocket } from "@/lib/socket";

/* ============================
   STATE TYPE
============================ */

interface AuthState {
    user: User | null;
    accessToken: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
    fieldErrors: Record<string, string>;
}

/* ============================
   ACTION TYPE
============================ */

interface AuthActions {
    register: (formData: FormData) => Promise<void>;
    login: (email: string, password: string) => Promise<void>;
    googleLogin: (code: string) => Promise<void>;
    logout: () => Promise<void>;
    setAccessToken: (token: string) => void;
    clearAuth: () => void;
    clearError: () => void;
    setFieldErrors: (errors: Record<string, string>) => void;
    clearFieldErrors: () => void;
}

/* ============================
   INITIAL STATE
============================ */

const initialState: AuthState = {
    user: null,
    accessToken: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
    fieldErrors: {},
};

/* ============================
   STORE
============================ */

export const useAuthStore = create<AuthState & AuthActions>()(
    persist(
        devtools((set, get) => ({
            ...initialState,

            /* ============================
               REGISTER
            ============================ */
            register: async (formData) => {
                set({ isLoading: true, error: null, fieldErrors: {} });

                try {
                    const { user, accessToken } = await authApi.register(formData);

                    set({
                        user,
                        accessToken,
                        isAuthenticated: true,
                        isLoading: false,
                        error: null,
                        fieldErrors: {},
                    });

                    // Connect socket after successful registration
                    connectSocket();
                } catch (error: any) {
                    // Check if error contains field-specific errors
                    if (error.fieldErrors && typeof error.fieldErrors === 'object') {
                        set({
                            fieldErrors: error.fieldErrors,
                            error: null, // Don't show generic error if field errors exist
                            isLoading: false,
                        });
                    } else {
                        set({
                            error: error.message,
                            isLoading: false,
                        });
                    }
                }
            },

            /* ============================
               LOGIN
            ============================ */
            login: async (email, password) => {
                set({ isLoading: true, error: null, fieldErrors: {} });

                try {
                    const { user, accessToken } = await authApi.login(email, password);

                    set({
                        user,
                        accessToken,
                        isAuthenticated: true,
                        isLoading: false,
                        error: null,
                        fieldErrors: {},
                    });

                    // Connect socket after successful login
                    connectSocket();
                } catch (error: any) {
                    if (error.fieldErrors && typeof error.fieldErrors === 'object') {
                        set({
                            fieldErrors: error.fieldErrors,
                            error: null, // Don't show generic error if field errors exist
                            isLoading: false,
                        });
                    } else {
                        set({
                            error: error.message,
                            isLoading: false,
                        });
                    }
                }
            },

            /* ============================
               GOOGLE LOGIN
            ============================ */
            googleLogin: async (code) => {
                set({ isLoading: true, error: null });

                try {
                    const { user, accessToken } = await authApi.googleLogin(code);

                    set({
                        user,
                        accessToken,
                        isAuthenticated: true,
                        isLoading: false,
                        error: null,
                    });

                    // Connect socket after successful Google login
                    connectSocket();
                } catch (error: any) {
                    set({
                        error: error.message,
                        isLoading: false,
                    });
                }
            },

            /* ============================
               LOGOUT
            ============================ */
            logout: async () => {
                try {
                    await authApi.logout();
                } catch {
                    // even if backend fails, clear frontend
                }

                // Disconnect socket before clearing auth
                disconnectSocket();
                set({ ...initialState });
            },

            /* ============================
               TOKEN SETTER
            ============================ */
            setAccessToken: (token) => {
                if (get().accessToken !== token) {
                    set({ accessToken: token });
                }
            },

            /* ============================
               CLEAR AUTH
            ============================ */
            clearAuth: () => {
                // Disconnect socket when auth is cleared
                disconnectSocket();
                set({ ...initialState });
            },

            /* ============================
               CLEAR ERROR
            ============================ */
            clearError: () => {
                if (get().error) {
                    set({ error: null });
                }
            },

            /* ============================
               SET FIELD ERRORS
            ============================ */
            setFieldErrors: (errors) => {
                set({ fieldErrors: errors });
            },

            /* ============================
               CLEAR FIELD ERRORS
            ============================ */
            clearFieldErrors: () => {
                set({ fieldErrors: {} });
            },
        })),
        {
            name: "auth-storage",
            partialize: (state) => ({
                user: state.user,
                accessToken: state.accessToken,
                isAuthenticated: state.isAuthenticated,
            }),
        }
    )
);
