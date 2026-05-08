import axios from "axios";
import { useAuthStore } from "@/store/auth.store";

const API = axios.create({
    baseURL: "http://localhost:5000/api/v1/",
    withCredentials: true,
});

API.interceptors.request.use((config) => {
    const token = useAuthStore.getState().accessToken;

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export default API;