import API from "@/config/ApiConfig";
import { AxiosError } from "axios";

/* ============================
   TYPES
============================ */

export interface AdminUser {
    _id: string;
    fullName: string;
    email: string;
    profileImage?: string;
    user_type: "admin";
    authProvider: "local" | "google";
    createdAt: string;
}

interface AuthResponse {
    statusCode: number;
    data: {
        user: AdminUser & { user_type: string };
        accessToken: string;
        refreshToken: string;
    };
    message: string;
}

interface CustomError extends Error {
    fieldErrors?: Record<string, string>;
}

function handleApiError(error: unknown): never {
    const axiosError = error as AxiosError<any>;

    const customError: CustomError = new Error(
        axiosError.response?.data?.message ||
        axiosError.response?.data?.error ||
        axiosError.message ||
        "Something went wrong"
    );

    if (
        axiosError.response?.data?.details &&
        Array.isArray(axiosError.response.data.details)
    ) {
        const fieldErrors: Record<string, string> = {};
        axiosError.response.data.details.forEach((detail: any) => {
            if (detail.field && detail.message) {
                fieldErrors[detail.field] = detail.message;
            }
        });
        customError.fieldErrors = fieldErrors;
    }

    throw customError;
}

/* ============================
   ADMIN AUTH API
============================ */

export const adminAuthApi = {
    /**
     * Login — same /auth/login endpoint, but validates user_type === "admin"
     * Throws if credentials belong to a non-admin account.
     */
    async login(
        email: string,
        password: string
    ): Promise<{ user: AdminUser; accessToken: string; refreshToken: string }> {
        try {
            const res = await API.post<AuthResponse>("/auth/login", {
                email,
                password,
            });

            const { user, accessToken, refreshToken } = res.data.data;

            // ── Admin guard ──────────────────────────────────────────
            if (user.user_type !== "admin") {
                throw new Error(
                    "Access denied. This portal is for administrators only."
                );
            }

            return { user: user as AdminUser, accessToken, refreshToken };
        } catch (error) {
            // Re-throw our custom admin-guard error as-is
            if (error instanceof Error && error.message.includes("Access denied")) {
                throw error;
            }
            handleApiError(error);
        }
    },

    async logout(): Promise<void> {
        try {
            await API.post("/auth/logout");
        } catch (error) {
            handleApiError(error);
        }
    },
};