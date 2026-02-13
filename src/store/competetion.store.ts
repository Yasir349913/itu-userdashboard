import { Competition, competitionApi, RegistrationPayload } from "@/api/CompetitionApi";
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

    isLoading: boolean;
    isRegistering: boolean;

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
    }) => Promise<void>;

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
    isLoading: false,
    isRegistering: false,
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
