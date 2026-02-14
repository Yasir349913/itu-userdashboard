import {
    Competition,
    CalendarCompetition,
    competitionApi,
    Registration,
    RegistrationPayload,
} from "@/api/CompetitionApi";
import { create } from "zustand";
import { devtools } from "zustand/middleware";


/* ============================
   STATE
============================ */

interface CompetitionState {
    competitions: Competition[];
    total: number;
    page: number;
    limit: number;

    registrations: Registration[];
    registrationsTotal: number;
    registrationsPage: number;
    registrationsLimit: number;

    calendar: CalendarCompetition[];
    isLoadingCalendar: boolean;

    isLoading: boolean;
    isRegistering: boolean;
    isLoadingRegistrations: boolean;

    error: string | null;
}

/* ============================
   ACTIONS
============================ */

interface CompetitionActions {
    fetchCompetitions: (params?: {
        page?: number;
        limit?: number;
        sort?: string;
        search?: string;
        competitionType?: string;
    }) => Promise<void>;

    fetchMyRegistrations: (params?: {
        page?: number;
        limit?: number;
        status?: string;
    }) => Promise<void>;

    fetchCalendar: () => Promise<void>;

    register: (
        competitionId: string,
        payload: RegistrationPayload
    ) => Promise<void>;

    clearError: () => void;
    resetCompetitions: () => void;
}

/* ============================
   INITIAL STATE
============================ */

const initialState: CompetitionState = {
    competitions: [],
    total: 0,
    page: 1,
    limit: 10,
    registrations: [],
    registrationsTotal: 0,
    registrationsPage: 1,
    registrationsLimit: 10,
    calendar: [],
    isLoadingCalendar: false,
    isLoading: false,
    isRegistering: false,
    isLoadingRegistrations: false,
    error: null,
};

/* ============================
   STORE
============================ */

export const useCompetitionStore =
    create<CompetitionState & CompetitionActions>()(
        devtools((set, get) => ({
            ...initialState,

            /* ============================
               FETCH COMPETITIONS
            ============================ */
            fetchCompetitions: async (params) => {
                if (get().isLoading) return;

                set({ isLoading: true, error: null });

                try {
                    const data = await competitionApi.getCompetitions(params);

                    set({
                        competitions: data.competitions,
                        total: data.total,
                        page: data.page,
                        limit: data.limit,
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
               FETCH MY REGISTRATIONS
            ============================ */
            fetchMyRegistrations: async (params) => {
                if (get().isLoadingRegistrations) return;

                set({ isLoadingRegistrations: true, error: null });

                try {
                    const data = await competitionApi.getMyRegistrations(params);

                    set({
                        registrations: data.registrations,
                        registrationsTotal: data.total,
                        registrationsPage: data.page,
                        registrationsLimit: data.limit,
                        isLoadingRegistrations: false,
                    });
                } catch (error: any) {
                    set({
                        error: error.message,
                        isLoadingRegistrations: false,
                    });
                }
            },

            /* ============================
               FETCH CALENDAR
            ============================ */
            fetchCalendar: async () => {
                if (get().isLoadingCalendar) return;

                set({ isLoadingCalendar: true, error: null });

                try {
                    const competitions = await competitionApi.getCalendar();

                    set({
                        calendar: competitions,
                        isLoadingCalendar: false,
                    });
                } catch (error: any) {
                    set({
                        error: error.message,
                        isLoadingCalendar: false,
                    });
                }
            },

            /* ============================
               REGISTER COMPETITION
            ============================ */
            register: async (competitionId, payload) => {
                if (get().isRegistering) return;

                set({ isRegistering: true, error: null });

                try {
                    await competitionApi.registerCompetition(
                        competitionId,
                        payload
                    );

                    // Refetch registrations and competitions after successful registration
                    await get().fetchMyRegistrations();
                    await get().fetchCompetitions();

                    set({ isRegistering: false });
                } catch (error: any) {
                    set({
                        error: error.message,
                        isRegistering: false,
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
            resetCompetitions: () => {
                set({ ...initialState });
            },
        }))
    );
