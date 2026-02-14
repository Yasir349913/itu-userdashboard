import API from "@/config/ApiConfig";
import { AxiosError } from "axios";

/* ============================
   TYPES
============================ */

export interface User {
    _id: string;
    fullName: string;
    email: string;
    profileImage?: string;
    authProvider: "local" | "google";
    createdAt: string;
}

interface AuthResponse {
    statusCode: number;
    data: {
        user: User;
        accessToken: string;
        refreshToken: string;
    };
    message: string;
}

interface RefreshResponse {
    statusCode: number;
    data: {
        accessToken: string;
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

    // Convert backend details array to fieldErrors object
    if (axiosError.response?.data?.details && Array.isArray(axiosError.response.data.details)) {
        const fieldErrors: Record<string, string> = {};
        axiosError.response.data.details.forEach((detail: any) => {
            if (detail.field && detail.message) {
                fieldErrors[detail.field] = detail.message;
            }
        });
        customError.fieldErrors = fieldErrors;
    }
    // Also check for direct errors object
    else if (axiosError.response?.data?.errors && typeof axiosError.response.data.errors === 'object') {
        customError.fieldErrors = axiosError.response.data.errors;
    }

    throw customError;
}

/* ============================
   AUTH API CALLS
============================ */

export const authApi = {
    async register(formData: FormData): Promise<AuthResponse["data"]> {
        try {
            console.log("🚀 Sending registration request with FormData");

            // Debug: Log FormData contents
            for (let pair of formData.entries()) {
                if (pair[1] instanceof File) {
                    console.log(`  ${pair[0]}: [File: ${pair[1].name}, ${pair[1].size} bytes, ${pair[1].type}]`);
                } else {
                    console.log(`  ${pair[0]}: ${pair[1]}`);
                }
            }

            // Don't manually set Content-Type - let browser set it with boundary parameter
            const res = await API.post<AuthResponse>("/auth/register", formData);

            console.log("✅ Registration successful:", res.data);
            return res.data.data;
        } catch (error) {
            console.error("❌ Registration failed:", error);
            handleApiError(error);
        }
    },

    async login(email: string, password: string): Promise<AuthResponse["data"]> {
        try {
            const res = await API.post<AuthResponse>("/auth/login", {
                email,
                password,
            });

            return res.data.data;
        } catch (error) {
            handleApiError(error);
        }
    },

    async googleLogin(code: string): Promise<AuthResponse["data"]> {
        try {
            const res = await API.post<AuthResponse>("/auth/google", { code });
            return res.data.data;
        } catch (error) {
            handleApiError(error);
        }
    },

    async refreshToken(refreshToken: string): Promise<string> {
        try {
            const res = await API.post<RefreshResponse>("/auth/refresh-token", {
                refreshToken,
            });

            return res.data.data.accessToken;
        } catch (error) {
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
