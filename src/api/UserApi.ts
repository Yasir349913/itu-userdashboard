import API from "@/config/ApiConfig";
import { AxiosError } from "axios";

/* ============================
   TYPES
============================ */

export interface UserProfile {
    _id: string;
    fullName: string;
    email: string;
    profileImage?: string;
    authProvider: "local" | "google";
    createdAt: string;
    updatedAt: string;
}

interface ProfileResponse {
    statusCode: number;
    data: {
        user: UserProfile;
    };
    message: string;
}

/* ============================
   ERROR HANDLER
============================ */

function handleApiError(error: unknown): never {
    const axiosError = error as AxiosError<any>;

    const message =
        axiosError.response?.data?.message ||
        axiosError.response?.data?.error ||
        axiosError.message ||
        "Something went wrong";

    throw new Error(message);
}

/* ============================
   USER API
============================ */

export const userApi = {
    async getProfile(): Promise<UserProfile> {
        try {
            const res = await API.get<ProfileResponse>("/users/profile");
            return res.data.data.user;
        } catch (error) {
            handleApiError(error);
        }
    },

    async updateProfile(formData: FormData): Promise<UserProfile> {
        try {
            const res = await API.put<ProfileResponse>(
                "/users/profile",
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            return res.data.data.user;
        } catch (error) {
            handleApiError(error);
        }
    },

    async changePassword(
        currentPassword: string,
        newPassword: string,
        confirmPassword: string
    ): Promise<void> {
        try {
            await API.put("/users/update-password", {
                currentPassword,
                newPassword,
                confirmPassword,
            });
        } catch (error) {
            handleApiError(error);
        }
    },
};
