"use client";

import { Competition } from "@/api/CompetitionApi";
import CompetitionCardSkeleton from "@/components/competitionComponents/CompetitionCardSkeleton";
import CompetitionCard from "@/components/competitionComponents/CompetitionsCard";
import Pagination from "@/components/competitionComponents/Pagination";
import RegistrationModal from "@/components/competitionComponents/RegistrationModal";
import SearchFilterBar, { FilterState } from "@/components/competitionComponents/SearchFilters";
import { useCompetitionStore } from "@/store/competetion.store";
import {
    useState,
    useEffect,
    useCallback,
    useMemo,
    useRef,
} from "react";
import { useShallow } from "zustand/shallow";


/* ─── Debounce hook — stable, no external deps ───────────── */
function useDebounce<T>(value: T, delay: number): T {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(timer);
    }, [value, delay]);
    return debounced;
}

/* ─── Module-level defaults ──────────────────────────────── */
const DEFAULT_FILTER: FilterState = {
    search: "",
    sort: "eventDate",
    type: "",
};

const LIMIT = 9;

/* ─── Page ───────────────────────────────────────────────── */
export default function CompetitionsPage() {
    const { competitions, total, page, isLoading, registrations, fetchCompetitions, fetchMyRegistrations, resetCompetitions } =
        useCompetitionStore(
            useShallow((s) => ({
                competitions: s.competitions,
                total: s.total,
                page: s.page,
                isLoading: s.isLoading,
                registrations: s.registrations,
                fetchCompetitions: s.fetchCompetitions,
                fetchMyRegistrations: s.fetchMyRegistrations,
                resetCompetitions: s.resetCompetitions,
            })),
        );

    const [filter, setFilter] = useState<FilterState>(DEFAULT_FILTER);
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedComp, setSelectedComp] = useState<Competition | null>(null);

    const debouncedSearch = useDebounce(filter.search, 350);

    // Build fetch params — memoized so effect only fires when values actually change
    const fetchParams = useMemo(
        () => ({
            page: currentPage,
            limit: LIMIT,
            sort: filter.sort,
            search: debouncedSearch || undefined,
            ...(filter.type ? { competitionType: filter.type } : {}),
        }),
        [currentPage, filter.sort, filter.type, debouncedSearch],
    );

    // Fetch on mount + whenever params change
    useEffect(() => {
        fetchCompetitions(fetchParams);
        fetchMyRegistrations();
    }, [fetchCompetitions, fetchMyRegistrations, fetchParams]);

    // Reset to page 1 when filter changes
    const prevFiltersRef = useRef({ search: debouncedSearch, type: filter.type, sort: filter.sort });
    useEffect(() => {
        const prev = prevFiltersRef.current;
        if (
            prev.search !== debouncedSearch ||
            prev.type !== filter.type ||
            prev.sort !== filter.sort
        ) {
            setCurrentPage(1);
        }
        prevFiltersRef.current = { search: debouncedSearch, type: filter.type, sort: filter.sort };
    }, [debouncedSearch, filter.type, filter.sort]);

    // Cleanup on unmount
    useEffect(() => () => resetCompetitions(), [resetCompetitions]);

    /* ── Stable handlers ─────────────────────────────────── */
    const handleFilterChange = useCallback((next: FilterState) => {
        setFilter(next);
    }, []);

    const handleRegister = useCallback((competition: Competition) => {
        setSelectedComp(competition);
    }, []);

    const handleModalClose = useCallback(() => {
        setSelectedComp(null);
    }, []);

    const handlePageChange = useCallback((p: number) => {
        setCurrentPage(p);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, []);

    // Helper to check if user is registered for a competition
    const isCompetitionRegistered = useCallback((competitionId: string) => {
        return registrations.some((reg) => reg.competition._id === competitionId);
    }, [registrations]);

    const isEmpty = !isLoading && competitions.length === 0;

    return (
        <div className="min-h-screen bg-snow p-7">
            <div className="max-w-5xl mx-auto flex flex-col gap-6">

                {/* Page header */}
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <p className="text-[10px] font-mono tracking-widest text-primary mb-1">
                            EVENTS
                        </p>
                        <h1 className="text-2xl font-bold text-primary-navy">
                            Competitions
                        </h1>
                        {!isLoading && (
                            <p className="text-xs text-primary-soft mt-1 font-mono">
                                {total} competition{total !== 1 ? "s" : ""} available
                            </p>
                        )}
                    </div>

                    {/* Live indicator */}
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-snow-soft bg-white text-xs font-mono text-primary-soft">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                        Live
                    </div>
                </div>

                {/* Search + filters */}
                <SearchFilterBar value={filter} onChange={handleFilterChange} />

                {/* Grid */}
                {isLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Array.from({ length: LIMIT }).map((_, i) => (
                            <CompetitionCardSkeleton key={i} />
                        ))}
                    </div>
                ) : isEmpty ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-snow border border-snow-soft flex items-center justify-center text-3xl">
                            🏆
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-primary-navy">
                                No competitions found
                            </h3>
                            <p className="text-sm text-primary-soft mt-1">
                                {filter.search
                                    ? `No results for "${filter.search}". Try a different search.`
                                    : "Check back later for upcoming events."}
                            </p>
                        </div>
                        {filter.search && (
                            <button
                                onClick={() => setFilter(DEFAULT_FILTER)}
                                className="px-4 py-2 rounded-xl text-xs font-semibold text-primary-dark border border-snow-soft hover:bg-snow transition-colors"
                            >
                                Clear search
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {competitions.map((competition: any) => (
                            <CompetitionCard
                                key={competition._id}
                                competition={competition}
                                onRegister={handleRegister}
                                isRegistered={isCompetitionRegistered(competition._id)}
                            />
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {!isLoading && !isEmpty && (
                    <Pagination
                        page={currentPage}
                        total={total}
                        limit={LIMIT}
                        onChange={handlePageChange}
                    />
                )}
            </div>

            {/* Registration modal — portal-like, outside grid */}
            <RegistrationModal
                competition={selectedComp}
                onClose={handleModalClose}
            />
        </div>
    );
}