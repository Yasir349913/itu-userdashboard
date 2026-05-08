"use client";

import { memo, useMemo } from "react";
import { useAuthStore } from "@/store/auth.store";
import ActivityFeed from "@/components/dashboardComponents/ActivityFeed";
import ActivitySkeleton from "@/components/dashboardComponents/ActivitySkeleton";
import BarChart from "@/components/dashboardComponents/BarChart";
import ChartSkeleton from "@/components/dashboardComponents/ChartSkeleton";
import MetricCard from "@/components/dashboardComponents/MetricCard";
import MetricCardSkeleton from "@/components/dashboardComponents/MetricCardSkeleton";
import WelcomeBanner from "@/components/dashboardComponents/WelcomeBanner";

// Module-level constant — never recreated on render
const STATUS_LABELS = ["USR", "ACT", "BLK", "NEW", "ADM", "TOT"] as const;

// ─── Types ────────────────────────────────────────────────────────────────────
interface AdminStats {
    totalUsers: number;
    activeUsers: number;
    blockedUsers: number;
    newToday: number;
    adminCount: number;
    totalRegistrations: number;
}

interface AdminDashboardProps {
    /** Pass real stats from your store/API; falls back to demo data when omitted */
    stats?: AdminStats;
    isLoading?: boolean;
    recentActivity?: { label: string; time: string; icon: string }[];
}

// ─── Component ────────────────────────────────────────────────────────────────
const AdminDashboard = memo(function AdminDashboard({
    stats,
    isLoading = false,
    recentActivity,
}: AdminDashboardProps) {
    const user = useAuthStore((s) => s.user);

    // ── Demo / fallback data ──────────────────────────────────────────────────
    const data: AdminStats = stats ?? {
        totalUsers: 1200,
        activeUsers: 850,
        blockedUsers: 50,
        newToday: 25,
        adminCount: 5,
        totalRegistrations: 3400,
    };

    const {
        totalUsers,
        activeUsers,
        blockedUsers,
        newToday,
        adminCount,
        totalRegistrations,
    } = data;

    const chartData = useMemo(
        () => [
            totalUsers,
            activeUsers,
            blockedUsers,
            newToday,
            adminCount,
            totalRegistrations,
        ],
        [totalUsers, activeUsers, blockedUsers, newToday, adminCount, totalRegistrations],
    );

    const avgPerStatus = useMemo(() => {
        const total = chartData.reduce((a, b) => a + b, 0);
        return chartData.length ? Math.round(total / chartData.length) : 0;
    }, [chartData]);

    const totalAcrossStats = useMemo(
        () => chartData.reduce((a, b) => a + b, 0),
        [chartData],
    );

    const peakStat = useMemo(
        () => (chartData.length ? Math.max(...chartData) : 0),
        [chartData],
    );

    const chartStats = useMemo(
        () => [
            { label: "PEAK VALUE", val: `${peakStat}` },
            { label: "AVG VALUE", val: `${avgPerStatus}` },
            { label: "TOTAL", val: `${totalAcrossStats.toLocaleString()}` },
        ],
        [peakStat, avgPerStatus, totalAcrossStats],
    );

    const activityItems = recentActivity ?? [
        { label: `Active users: ${activeUsers}`, time: "Just now", icon: "🟢" },
        { label: `Blocked users: ${blockedUsers}`, time: "Just now", icon: "⛔" },
        { label: `New today: ${newToday}`, time: "Just now", icon: "🆕" },
        { label: `Total registrations: ${totalRegistrations}`, time: "Just now", icon: "📋" },
    ];

    // ── Skeleton ──────────────────────────────────────────────────────────────
    if (isLoading) {
        return (
            <div className="flex flex-col gap-4">
                <div className="h-22 rounded-2xl bg-snow-soft animate-pulse" />
                <div className="grid grid-cols-4 gap-3.5">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <MetricCardSkeleton key={i} />
                    ))}
                </div>
                <div className="grid grid-cols-[1fr_360px] gap-3.5">
                    <ChartSkeleton />
                    <ActivitySkeleton />
                </div>
            </div>
        );
    }

    // ── Content ───────────────────────────────────────────────────────────────
    return (
        <div className="flex flex-col gap-4">
            {/* Welcome banner — reuses same component as UserDashboard */}
            <WelcomeBanner
                name={user?.fullName ?? user?.email ?? "Admin"}
                avatar={null}
            />

            {/* KPI cards */}
            <div className="grid grid-cols-4 gap-3.5">
                <MetricCard
                    title="Total Users"
                    value={String(totalUsers)}
                    sub="All time"
                    icon="👥"
                    trend="up"
                    trendLabel="Total"
                />
                <MetricCard
                    title="Active Users"
                    value={String(activeUsers)}
                    sub="Currently active"
                    icon="🟢"
                    trend="up"
                    trendLabel="Active"
                />
                <MetricCard
                    title="Blocked"
                    value={String(blockedUsers)}
                    sub="Restricted accounts"
                    icon="⛔"
                />
                <MetricCard
                    title="New Today"
                    value={String(newToday)}
                    sub="Registered today"
                    icon="🆕"
                    sparkData={chartData}
                />
            </div>

            {/* Chart + Activity row */}
            <div className="grid grid-cols-[1fr_360px] gap-3.5">
                {/* Stats bar chart */}
                <div className="bg-white rounded-2xl p-5 border border-snow-soft shadow-sm flex flex-col gap-4">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[10px] font-mono tracking-widest text-primary">
                                USER STATISTICS
                            </p>
                            <p className="text-lg font-semibold text-primary-navy mt-0.5">
                                Overview
                            </p>
                        </div>
                        <span className="text-[11px] font-semibold font-mono px-2.5 py-1 rounded-full bg-green-50 text-green-700">
                            Live
                        </span>
                    </div>

                    <BarChart data={chartData} labels={STATUS_LABELS} />

                    <div className="grid grid-cols-3 gap-3 pt-4 border-t border-snow-soft">
                        {chartStats.map((s) => (
                            <div key={s.label}>
                                <p className="text-[9px] font-mono tracking-widest text-primary-soft">
                                    {s.label}
                                </p>
                                <p className="text-base font-semibold text-primary-navy mt-1">
                                    {s.val}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Activity feed */}
                <ActivityFeed items={activityItems} />
            </div>
        </div>
    );
});

export default AdminDashboard;