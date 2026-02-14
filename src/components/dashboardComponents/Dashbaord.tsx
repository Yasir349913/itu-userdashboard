import { memo, useMemo } from "react";
import { useDashboardStore } from "@/store/dashboard.store";
import { useUserStore } from "@/store/user.store";
import ActivityFeed from "./ActivityFeed";
import ActivitySkeleton from "./ActivitySkeleton";
import BarChart from "./BarChart";
import ChartSkeleton from "./ChartSkeleton";
import MetricCard from "./MetricCard";
import MetricCardSkeleton from "./MetricCardSkeleton";
import WelcomeBanner from "./WelcomeBanner";



// Module-level constant — never recreated on render
const STATUS_LABELS = ["APR", "PEN", "REJ", "ENR", "UP", "TOT"] as const;

const UserDashboard = memo(function UserDashboard() {
    const { userStats, isLoading } = useDashboardStore();
    const profile = useUserStore((s) => s.profile);

    const totalRegistrations = userStats?.totalRegistrations ?? 0;
    const approvedRegistrations = userStats?.approvedRegistrations ?? 0;
    const pendingRegistrations = userStats?.pendingRegistrations ?? 0;
    const rejectedRegistrations = userStats?.rejectedRegistrations ?? 0;
    const totalEnrolledCompetitions = userStats?.totalEnrolledCompetitions ?? 0;
    const upcomingApprovedCompetitions = userStats?.upcomingApprovedCompetitions ?? 0;

    const chartData = useMemo(
        () => [
            approvedRegistrations,
            pendingRegistrations,
            rejectedRegistrations,
            totalEnrolledCompetitions,
            upcomingApprovedCompetitions,
            totalRegistrations,
        ],
        [
            approvedRegistrations,
            pendingRegistrations,
            rejectedRegistrations,
            totalEnrolledCompetitions,
            upcomingApprovedCompetitions,
            totalRegistrations,
        ]
    );

    const avgPerStatus = useMemo(() => {
        const total = chartData.reduce((a: number, b: number) => a + b, 0);
        return chartData.length ? Math.round(total / chartData.length) : 0;
    }, [chartData]);

    const totalAcrossStats = useMemo(() => {
        return chartData.reduce((a: number, b: number) => a + b, 0);
    }, [chartData]);

    const peakStat = useMemo(() => {
        return chartData.length ? Math.max(...chartData) : 0;
    }, [chartData]);

    const chartStats = useMemo(
        () => [
            { label: "PEAK VALUE", val: `${peakStat}` },
            { label: "AVG VALUE", val: `${avgPerStatus}` },
            { label: "TOTAL", val: `${totalAcrossStats.toLocaleString()}` },
        ],
        [peakStat, avgPerStatus, totalAcrossStats],
    );

    // ── Skeleton ──────────────────────────────────────────────
    if (isLoading || !userStats) {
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

    // ── Content ───────────────────────────────────────────────
    return (
        <div className="flex flex-col gap-4">
            {/* Welcome banner */}
            <WelcomeBanner name={profile?.fullName ?? "User"} avatar={profile?.profileImage ?? null} />

            {/* KPI cards */}
            <div className="grid grid-cols-4 gap-3.5">
                <MetricCard
                    title="Total Registrations"
                    value={String(totalRegistrations)}
                    sub="All time"
                    icon="📋"
                    trend="up"
                    trendLabel="Total"
                />
                <MetricCard
                    title="Approved"
                    value={String(approvedRegistrations)}
                    sub="Approved"
                    icon="✅"
                    trend="up"
                    trendLabel="Approved"
                />
                <MetricCard
                    title="Pending"
                    value={String(pendingRegistrations)}
                    sub="Awaiting review"
                    icon="⏳"
                />
                <MetricCard
                    title="Rejected"
                    value={String(rejectedRegistrations)}
                    sub="Rejected"
                    icon="❌"
                    sparkData={chartData}
                />
            </div>

            {/* Chart + Activity row */}
            <div className="grid grid-cols-[1fr_360px] gap-3.5">
                {/* Monthly spend chart */}
                {/* <div className="bg-white rounded-2xl p-5 border border-snow-soft shadow-sm flex flex-col gap-4">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[10px] font-mono tracking-widest text-primary">
                                MONTHLY SPEND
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
                </div> */}

                {/* Activity feed */}
                {/* <ActivityFeed
                    items={[
                        { label: `Approved registrations: ${approvedRegistrations}`, time: "Just now", icon: "✅" },
                        { label: `Pending registrations: ${pendingRegistrations}`, time: "Just now", icon: "⏳" },
                        { label: `Rejected registrations: ${rejectedRegistrations}`, time: "Just now", icon: "❌" },
                        { label: `Enrolled competitions: ${totalEnrolledCompetitions}`, time: "Just now", icon: "🏁" },
                    ]}
                /> */}
            </div>
        </div>
    );
});

export default UserDashboard;