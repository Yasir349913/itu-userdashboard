import { userApi, UserProfile } from "@/api/UserApi";
import { create } from "zustand";
import { devtools } from "zustand/middleware";

/* ============================
   STATE
============================ */

interface UserState {
    profile: UserProfile | null;
    isLoading: boolean;
    error: string | null;
}

/* ============================
   ACTIONS
============================ */

interface UserActions {
    fetchProfile: () => Promise<void>;
    updateProfile: (formData: FormData) => Promise<void>;
    changePassword: (
        currentPassword: string,
        newPassword: string,
        confirmPassword: string
    ) => Promise<void>;
    clearError: () => void;
    resetUser: () => void;
}

/* ============================
   INITIAL STATE
============================ */

const initialState: UserState = {
    profile: null,
    isLoading: false,
    error: null,
};

/* ============================
   STORE
============================ */

export const useUserStore = create<UserState & UserActions>()(
    devtools((set, get) => ({
        ...initialState,

        /* ============================
           FETCH PROFILE
        ============================ */
        fetchProfile: async () => {
            if (get().isLoading) return;

            set({ isLoading: true, error: null });

            try {
                const profile = await userApi.getProfile();

                // Avoid unnecessary re-render
                if (JSON.stringify(get().profile) !== JSON.stringify(profile)) {
                    set({ profile });
                }

                set({ isLoading: false });
            } catch (error: any) {
                set({
                    error: error.message,
                    isLoading: false,
                });
            }
        },

        /* ============================
           UPDATE PROFILE
        ============================ */
        updateProfile: async (formData) => {
            set({ isLoading: true, error: null });

            try {
                const updatedProfile = await userApi.updateProfile(formData);

                set({
                    profile: updatedProfile,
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
           CHANGE PASSWORD
        ============================ */
        changePassword: async (
            currentPassword,
            newPassword,
            confirmPassword
        ) => {
            set({ isLoading: true, error: null });

            try {
                await userApi.changePassword(
                    currentPassword,
                    newPassword,
                    confirmPassword
                );

                set({ isLoading: false });
            } catch (error: any) {
                set({
                    error: error.message,
                    isLoading: false,
                });
            }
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
           RESET
        ============================ */
        resetUser: () => {
            set({ ...initialState });
        },
    }))
);
