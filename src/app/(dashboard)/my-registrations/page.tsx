"use client";

import type { Registration } from "@/api/CompetitionApi";
import RegistrationCard from "@/components/RegistrationComponents/RegistrationCard";
import RegistrationCardSkeleton from "@/components/RegistrationComponents/ResgistrationCardSkeleton";
import StatsBar from "@/components/RegistrationComponents/StatsBar";
import StatsBarSkeleton from "@/components/RegistrationComponents/StatsBarSkeleton";
import StatusFilterTabs, { StatusFilter } from "@/components/RegistrationComponents/StatusFilter";
import { useCompetitionStore } from "@/store/competetion.store";
import { useState, useEffect, useCallback, useMemo } from "react";
import { useShallow } from "zustand/shallow";

const LIMIT = 9;

export default function MyRegistrationsPage() {
    // Slice only what this page needs — shallow prevents extra rerenders
    const {
        registrations,
        registrationsTotal,
        registrationsPage,
        isLoadingRegistrations,
        fetchMyRegistrations,
        clearError,
        error,
    } = useCompetitionStore(
        useShallow((s) => ({
            registrations: s.registrations,
            registrationsTotal: s.registrationsTotal,
            registrationsPage: s.registrationsPage,
            isLoadingRegistrations: s.isLoadingRegistrations,
            fetchMyRegistrations: s.fetchMyRegistrations,
            clearError: s.clearError,
            error: s.error,
        })),
    );

    const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
    const [page, setPage] = useState(1);

    // Memoized params — effect only fires on real change
    const fetchParams = useMemo(
        () => ({
            page,
            limit: LIMIT,
            status: statusFilter === "all" ? undefined : statusFilter,
        }),
        [page, statusFilter],
    );

    useEffect(() => {
        fetchMyRegistrations(fetchParams);
    }, [fetchMyRegistrations, fetchParams]);

    // Stable handlers
    const handleStatusChange = useCallback((s: StatusFilter) => {
        setStatusFilter(s);
        setPage(1);
    }, []);

    const handlePageChange = useCallback((p: number) => {
        setPage(p);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, []);

    const handleDismissError = useCallback(() => clearError(), [clearError]);

    const totalPages = Math.ceil(registrationsTotal / LIMIT);
    const isInitial = isLoadingRegistrations && registrations.length === 0;
    const isEmpty = !isLoadingRegistrations && registrations.length === 0;

    return (
        <div className="min-h-screen bg-snow p-7">
            <div className="max-w-5xl mx-auto flex flex-col gap-6">

                {/* Page header */}
                <div>
                    <p className="text-[10px] font-mono tracking-widest text-primary mb-1">
                        MY ACCOUNT
                    </p>
                    <h1 className="text-2xl font-bold text-primary-navy">
                        My Registrations
                    </h1>
                    {!isLoadingRegistrations && (
                        <p className="text-xs text-primary-soft mt-1 font-mono">
                            {registrationsTotal} registration{registrationsTotal !== 1 ? "s" : ""} total
                        </p>
                    )}
                </div>

                {/* Error banner */}
                {error && (
                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                        <span className="shrink-0">⚠️</span>
                        <p className="flex-1">{error}</p>
                        <button
                            onClick={handleDismissError}
                            className="shrink-0 w-6 h-6 rounded-lg flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-100 transition-colors font-bold"
                        >
                            ×
                        </button>
                    </div>
                )}

                {/* Stats — skeleton on first load, real data after */}
                {isInitial ? (
                    <StatsBarSkeleton />
                ) : (
                    <StatsBar registrations={registrations} total={registrationsTotal} />
                )}

                {/* Status filter tabs */}
                <StatusFilterTabs value={statusFilter} onChange={handleStatusChange} />

                {/* Grid */}
                {isLoadingRegistrations ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Array.from({ length: LIMIT }).map((_, i) => (
                            <RegistrationCardSkeleton key={i} />
                        ))}
                    </div>
                ) : isEmpty ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-snow border border-snow-soft flex items-center justify-center text-3xl">
                            {statusFilter === "pending"
                                ? "🕐"
                                : statusFilter === "approved"
                                    ? "✅"
                                    : statusFilter === "rejected"
                                        ? "❌"
                                        : "📋"}
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-primary-navy">
                                {statusFilter === "all"
                                    ? "No registrations yet"
                                    : `No ${statusFilter} registrations`}
                            </h3>
                            <p className="text-sm text-primary-soft mt-1">
                                {statusFilter === "all"
                                    ? "Head to Competitions to register for an event."
                                    : `You don't have any ${statusFilter} registrations right now.`}
                            </p>
                        </div>
                        {statusFilter !== "all" && (
                            <button
                                onClick={() => handleStatusChange("all")}
                                className="px-4 py-2 rounded-xl text-xs font-semibold text-primary-dark border border-snow-soft bg-white hover:bg-snow transition-colors"
                            >
                                View all registrations
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {registrations.map((reg: Registration) => (
                            <RegistrationCard key={reg._id} registration={reg} />
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {!isLoadingRegistrations && !isEmpty && totalPages > 1 && (
                    <div className="flex items-center justify-between pt-2">
                        <p className="text-xs font-mono text-primary-soft">
                            Showing{" "}
                            {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, registrationsTotal)}{" "}
                            of {registrationsTotal}
                        </p>

                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => handlePageChange(page - 1)}
                                disabled={page === 1}
                                className="w-8 h-8 rounded-lg border border-snow-soft bg-white text-xs text-primary-dark
                  hover:border-primary-soft transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                                ‹
                            </button>

                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                                <button
                                    key={p}
                                    onClick={() => handlePageChange(p)}
                                    className={`w-8 h-8 rounded-lg border text-xs font-semibold transition-all duration-150 ${p === page
                                        ? "bg-linear-to-b from-primary-dark to-primary text-white border-primary-dark shadow-sm"
                                        : "border-snow-soft bg-white text-primary-dark hover:border-primary-soft"
                                        }`}
                                >
                                    {p}
                                </button>
                            ))}

                            <button
                                onClick={() => handlePageChange(page + 1)}
                                disabled={page === totalPages}
                                className="w-8 h-8 rounded-lg border border-snow-soft bg-white text-xs text-primary-dark
                  hover:border-primary-soft transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                                ›
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}