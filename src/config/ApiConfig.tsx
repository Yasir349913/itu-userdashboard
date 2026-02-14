import axios, { AxiosInstance, AxiosResponse, AxiosError, InternalAxiosRequestConfig } from "axios";

// Create Axios instance
const API: AxiosInstance = axios.create({
    baseURL: "http://localhost:5000/api/v1/",
    withCredentials: true,
    // Don't set default Content-Type - let it be determined per request
});

// Request interceptor - httpOnly cookies are automatically included via withCredentials
API.interceptors.request.use(
    (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
        // If the data is FormData, don't set Content-Type (browser will set it with boundary)
        // Otherwise, set it to application/json
        if (config.data instanceof FormData) {
            // Remove Content-Type header so browser can set it with boundary
            delete config.headers['Content-Type'];
            console.log("📦 Detected FormData - letting browser set Content-Type with boundary");
        } else if (!config.headers['Content-Type']) {
            // For non-FormData requests, set JSON as default
            config.headers['Content-Type'] = 'application/json';
        }

        // httpOnly cookies are automatically sent by browser when withCredentials: true
        // If the backend expects a bearer token, attach it when available.
        try {
            const { useAuthStore } = require("@/store/auth.store");
            const { accessToken } = useAuthStore.getState();
            if (accessToken && !config.headers.Authorization) {
                config.headers.Authorization = `Bearer ${accessToken}`;
            }
        } catch (e) {
            console.error("Failed to read auth token:", e);
        }
        return config;
    },
    (error: AxiosError) => Promise.reject(error)
);

// Response interceptor
API.interceptors.response.use(
    (response: AxiosResponse) => response,
    (error: AxiosError) => {
        const status = error.response?.status;
        const data = error.response?.data as any;
        const errorMessage = data?.message || data?.error || error.message || `HTTP ${status}`;

        // Handle authentication errors
        if (status === 401 || status === 403) {
            console.error("🔒 Authentication failed - Token expired or invalid");

            // Clear auth via Zustand store
            try {
                const { useAuthStore } = require("../store/auth.store");
                useAuthStore.getState().clearAuth();
            } catch (e) {
                console.error("Failed to clear auth store:", e);
            }

            // Only redirect if we're not already on an auth page
            if (typeof window !== 'undefined' &&
                !window.location.pathname.includes('/sign-in') &&
                !window.location.pathname.includes('/sign-up')) {
                window.location.href = '/sign-in';
            }
        }

        console.error("API Error:", errorMessage);
        return Promise.reject(error);
    }
);

export default API;
