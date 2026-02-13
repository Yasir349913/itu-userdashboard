import API from "@/config/ApiConfig";
import { AxiosError } from "axios";

/* ============================
   TYPES
============================ */

export interface Competition {
    _id: string;
    title: string;
    description: string;
    category: string;
    competitionType: "solo" | "team";
    eventDate: string;
    startTime: string;
    endTime: string;
    price?: number;
    minParticipants: number;
    maxParticipants: number;
    registrationOpen: boolean;
    isActive: boolean;
    createdAt: string;
}

export interface TeamMember {
    name: string;
    registrationNumber: string;
    phoneNumber: string;
    universityName: string;
}

export interface RegistrationPayload {
    teamName?: string;
    teamMembers?: TeamMember[];
    paymentScreenshot?: string;
}

interface CompetitionListResponse {
    statusCode: number;
    data: {
        competitions: Competition[];
        total: number;
        page: number;
        limit: number;
    };
    message: string;
}

interface RegistrationResponse {
    statusCode: number;
    data: {
        registration: any;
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
   USER COMPETITION API
============================ */

export const competitionApi = {
    async getCompetitions(params?: {
        page?: number;
        limit?: number;
        sort?: string;
        search?: string;
    }) {
        try {
            const res = await API.get<CompetitionListResponse>(
                "/competition",
                { params }
            );

            return res.data.data;
        } catch (error) {
            handleApiError(error);
        }
    },

    async registerCompetition(
        competitionId: string,
        payload: RegistrationPayload
    ) {
        try {
            const res = await API.post<RegistrationResponse>(
                `/competition/register/${competitionId}`,
                payload
            );

            return res.data.data.registration;
        } catch (error) {
            handleApiError(error);
        }
    },
};
