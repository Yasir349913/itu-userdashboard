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

export interface Registration {
    _id: string;
    leader?: string;
    competition: Competition;
    status?: string;
    teamName?: string;
    teamMembers?: TeamMember[];
    paymentScreenshot?: string;
    createdAt?: string;
}

export interface CalendarCompetition {
    _id: string;
    title: string;
    category: string;
    eventDate: string;
    startTime: string;
    endTime: string;
    competitionType: "solo" | "team";
    maxParticipants: number;
    registrationOpen: boolean;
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

interface MyRegistrationsResponse {
    statusCode: number;
    data: {
        registrations: Registration[];
        total: number;
        page: number;
        limit: number;
    };
    message: string;
}

interface CalendarResponse {
    statusCode: number;
    data: {
        competitions: CalendarCompetition[];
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
        competitionType?: string;
    }) {
        try {
            const res = await API.get<CompetitionListResponse>(
                "/competitions",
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
                `/competitions/register/${competitionId}`,
                payload
            );

            return res.data.data.registration;
        } catch (error) {
            handleApiError(error);
        }
    },

    async getMyRegistrations(params?: {
        page?: number;
        limit?: number;
        status?: string;
    }) {
        try {
            const res = await API.get<MyRegistrationsResponse>(
                "/competitions/my-registrations",
                { params }
            );

            return res.data.data;
        } catch (error) {
            handleApiError(error);
        }
    },

    async getCalendar() {
        try {
            const res = await API.get<CalendarResponse>(
                "/competitions/calendar"
            );

            return res.data.data.competitions;
        } catch (error) {
            handleApiError(error);
        }
    },
};
