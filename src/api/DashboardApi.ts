import API from "@/config/ApiConfig";
import { AxiosError } from "axios";

/* ============================
   TYPES
============================ */

export interface UserDashboardStats {
    totalRegistrations: number;
    totalEnrolledCompetitions: number;
    pendingRegistrations: number;
    approvedRegistrations: number;
    rejectedRegistrations: number;
    upcomingApprovedCompetitions: number;
}

export interface AdminDashboardStats {
    totalCompetitions: number;
    activeCompetitions: number;
    registrationOpenCompetitions: number;
    totalRegistrations: number;
    incomingRequests: number;
    pendingRegistrations: number;
    approvedRegistrations: number;
    rejectedRegistrations: number;
    totalUsers: number;
    totalAdmins: number;
}

interface DashboardResponse<T> {
    statusCode: number;
    data: {
        stats: T;
    };
    message: string;
}

/* ============================
   ERROR HANDLER
============================ */

function handleError(error: unknown): never {
    const err = error as AxiosError<any>;
    const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Something went wrong";

    throw new Error(message);
}

/* ============================
   API
============================ */

export const dashboardApi = {
    async getUserStats() {
        try {
            const res = await API.get<DashboardResponse<UserDashboardStats>>(
                "/dashboard/user"
            );
            return res.data.data.stats;
        } catch (error) {
            handleError(error);
        }
    },

    async getAdminStats() {
        try {
            const res = await API.get<DashboardResponse<AdminDashboardStats>>(
                "/dashboard/admin"
            );
            return res.data.data.stats;
        } catch (error) {
            handleError(error);
        }
    },
};
