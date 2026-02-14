"use client";

import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { useCompetitionStore } from "@/store/competetion.store";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarPage() {
    const { calendar, fetchCalendar, isLoadingCalendar } =
        useCompetitionStore();

    const [currentMonth, setCurrentMonth] = useState(dayjs());
    const [selectedDay, setSelectedDay] = useState<dayjs.Dayjs | null>(null);

    useEffect(() => {
        fetchCalendar();
    }, [fetchCalendar]);

    const today = dayjs();

    const daysInMonth = useMemo(() => {
        const startOfMonth = currentMonth.startOf("month");
        const startDay = startOfMonth.day();
        const totalDays = currentMonth.endOf("month").date();
        const days: (dayjs.Dayjs | null)[] = [];
        for (let i = 0; i < startDay; i++) days.push(null);
        for (let d = 1; d <= totalDays; d++) days.push(startOfMonth.date(d));
        return days;
    }, [currentMonth]);

    const getEventsForDate = (date: dayjs.Dayjs) =>
        calendar.filter((e) => dayjs(e.eventDate).isSame(date, "day"));

    const selectedEvents = selectedDay ? getEventsForDate(selectedDay) : [];

    const totalMonthEvents = useMemo(
        () => calendar.filter((e) => dayjs(e.eventDate).isSame(currentMonth, "month")).length,
        [calendar, currentMonth]
    );

    return (
        <>
            <style>{`
                @keyframes fadeUp {
                    from { opacity: 0; transform: translateY(8px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                @keyframes slideDown {
                    from { opacity: 0; transform: translateY(-6px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                .cal-cell { animation: fadeUp 0.25s ease both; }
                .event-panel { animation: slideDown 0.2s ease both; }
                .day-tile {
                    cursor: pointer;
                    transition: transform 0.15s ease, box-shadow 0.15s ease;
                }
                .day-tile:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 18px rgba(91,157,201,0.15);
                }
                .nav-btn { transition: all 0.15s ease; }
                .nav-btn:hover {
                    background: #CFE6F7 !important;
                    border-color: #A9C7E3 !important;
                    transform: scale(1.06);
                }
            `}</style>

            <div className="min-h-screen bg-[#F5F9FC] p-6 md:p-8">
                <div className="max-w-5xl mx-auto space-y-6">

                    {/* ── Header ── */}
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                        <div>
                            <p className="text-[10px] font-mono tracking-[0.2em] font-semibold text-[#5B9DC9] mb-1 uppercase">
                                Schedule
                            </p>
                            <h1 className="text-2xl md:text-3xl font-bold text-[#1a3a52]">
                                Competition Calendar
                            </h1>
                        </div>

                        <div
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold"
                            style={{
                                background: "white",
                                border: "1px solid #E2EDF5",
                                color: "#1a3a52",
                                boxShadow: "0 1px 6px rgba(91,157,201,0.08)"
                            }}
                        >
                            <span
                                className="w-2 h-2 rounded-full"
                                style={{
                                    background: "#5B9DC9",
                                    boxShadow: "0 0 0 3px #CFE6F7"
                                }}
                            />
                            {totalMonthEvents} event{totalMonthEvents !== 1 ? "s" : ""} this month
                        </div>
                    </div>

                    {/* ── Calendar card ── */}
                    <div
                        className="rounded-2xl overflow-hidden"
                        style={{
                            background: "white",
                            border: "1px solid #E2EDF5",
                            boxShadow: "0 2px 20px rgba(91,157,201,0.07)"
                        }}
                    >
                        {/* Month navigation */}
                        <div
                            className="flex items-center justify-between px-6 py-5"
                            style={{
                                borderBottom: "1px solid #E2EDF5",
                                background: "linear-gradient(135deg, #CFE6F7 0%, #F5F9FC 100%)"
                            }}
                        >
                            <button
                                className="nav-btn w-9 h-9 rounded-xl flex items-center justify-center"
                                style={{
                                    background: "white",
                                    border: "1px solid #E2EDF5",
                                    color: "#1a3a52",
                                    boxShadow: "0 1px 4px rgba(91,157,201,0.10)"
                                }}
                                onClick={() => setCurrentMonth(currentMonth.subtract(1, "month"))}
                                aria-label="Previous month"
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                                    <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </button>

                            <div className="text-center">
                                <p className="text-xl font-bold text-[#1a3a52]">
                                    {currentMonth.format("MMMM")}
                                </p>
                                <p className="text-xs font-mono text-[#5B9DC9]">
                                    {currentMonth.format("YYYY")}
                                </p>
                            </div>

                            <button
                                className="nav-btn w-9 h-9 rounded-xl flex items-center justify-center"
                                style={{
                                    background: "white",
                                    border: "1px solid #E2EDF5",
                                    color: "#1a3a52",
                                    boxShadow: "0 1px 4px rgba(91,157,201,0.10)"
                                }}
                                onClick={() => setCurrentMonth(currentMonth.add(1, "month"))}
                                aria-label="Next month"
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                                    <path d="M9 6L15 12L9 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </button>
                        </div>

                        <div className="p-4 md:p-5">
                            {/* Weekday labels */}
                            <div className="grid grid-cols-7 mb-2">
                                {WEEKDAYS.map((d) => (
                                    <div
                                        key={d}
                                        className="text-center text-[10px] font-mono font-semibold tracking-widest py-2 text-[#A9C7E3]"
                                    >
                                        {d.toUpperCase()}
                                    </div>
                                ))}
                            </div>

                            {/* Day cells */}
                            <div className="grid grid-cols-7 gap-1.5">
                                {daysInMonth.map((day, index) => {
                                    if (!day) return <div key={`e-${index}`} />;

                                    const events = getEventsForDate(day);
                                    const isToday = day.isSame(today, "day");
                                    const isSelected = selectedDay?.isSame(day, "day");
                                    const hasEvents = events.length > 0;

                                    let bg = "#F5F9FC";
                                    let borderColor = "#E2EDF5";
                                    let boxShadow = "none";
                                    if (isSelected) {
                                        bg = "#CFE6F7";
                                        borderColor = "#A9C7E3";
                                        boxShadow = "0 4px 16px rgba(91,157,201,0.18)";
                                    } else if (isToday) {
                                        bg = "#EEF6FC";
                                        borderColor = "#A9C7E3";
                                    }

                                    return (
                                        <div
                                            key={day.toString()}
                                            className="day-tile cal-cell rounded-xl p-2 min-h-[80px] md:min-h-[96px] relative"
                                            style={{
                                                background: bg,
                                                border: `1.5px solid ${borderColor}`,
                                                boxShadow,
                                                animationDelay: `${(index % 7) * 18}ms`
                                            }}
                                            onClick={() => setSelectedDay(isSelected ? null : day)}
                                        >
                                            {/* Day number */}
                                            <div
                                                className="w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold mb-1.5"
                                                style={{
                                                    background: isToday ? "#5B9DC9" : "transparent",
                                                    color: isToday ? "white" : isSelected ? "#3a7aab" : "#1a3a52"
                                                }}
                                            >
                                                {day.date()}
                                            </div>

                                            {/* Event pills */}
                                            <div className="space-y-0.5">
                                                {events.slice(0, 2).map((event, i) => (
                                                    <div
                                                        key={event._id}
                                                        className="flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] md:text-[10px] font-semibold truncate"
                                                        style={{
                                                            background: i === 0 ? "#CFE6F7" : "#E2EDF5",
                                                            border: `1px solid ${i === 0 ? "#A9C7E3" : "#E2EDF5"}`,
                                                            color: "#1a3a52"
                                                        }}
                                                    >
                                                        <span
                                                            className="w-1.5 h-1.5 rounded-full shrink-0"
                                                            style={{ background: i === 0 ? "#5B9DC9" : "#A9C7E3" }}
                                                        />
                                                        <span className="truncate">{event.title}</span>
                                                    </div>
                                                ))}
                                                {events.length > 2 && (
                                                    <p className="text-[9px] font-mono font-semibold pl-1 text-[#5B9DC9]">
                                                        +{events.length - 2} more
                                                    </p>
                                                )}
                                            </div>

                                            {/* Mobile dot */}
                                            {hasEvents && (
                                                <span
                                                    className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full md:hidden"
                                                    style={{ background: "#5B9DC9" }}
                                                />
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* ── Selected day panel ── */}
                    {selectedDay && (
                        <div
                            className="event-panel rounded-2xl overflow-hidden"
                            style={{
                                background: "white",
                                border: "1px solid #E2EDF5",
                                boxShadow: "0 2px 20px rgba(91,157,201,0.08)"
                            }}
                        >
                            {/* Panel header */}
                            <div
                                className="flex items-center justify-between px-5 py-4"
                                style={{
                                    borderBottom: "1px solid #E2EDF5",
                                    background: "linear-gradient(90deg, #CFE6F7 0%, white 60%)"
                                }}
                            >
                                <div>
                                    <p className="text-[10px] font-mono tracking-[0.15em] font-semibold uppercase text-[#5B9DC9]">
                                        {selectedDay.isSame(today, "day") ? "Today" : selectedDay.format("dddd")}
                                    </p>
                                    <h3 className="text-base font-bold text-[#1a3a52]">
                                        {selectedDay.format("MMMM D, YYYY")}
                                    </h3>
                                </div>

                                <button
                                    onClick={() => setSelectedDay(null)}
                                    className="nav-btn w-8 h-8 rounded-lg flex items-center justify-center"
                                    style={{
                                        background: "#F5F9FC",
                                        border: "1px solid #E2EDF5",
                                        color: "#A9C7E3"
                                    }}
                                    aria-label="Close"
                                >
                                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                                        <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                                    </svg>
                                </button>
                            </div>

                            {/* Event cards */}
                            <div className="p-5">
                                {selectedEvents.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-10 gap-3 text-center">
                                        <div
                                            className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl"
                                            style={{ background: "#F5F9FC", border: "1px solid #E2EDF5" }}
                                        >
                                            📅
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-[#1a3a52]">No events</p>
                                            <p className="text-xs text-[#A9C7E3] mt-0.5">Nothing scheduled for this day</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                        {selectedEvents.map((event, i) => (
                                            <div
                                                key={event._id}
                                                className="flex flex-col gap-2.5 p-4 rounded-xl"
                                                style={{
                                                    background: i % 2 === 0 ? "#CFE6F7" : "#F5F9FC",
                                                    border: `1px solid ${i % 2 === 0 ? "#A9C7E3" : "#E2EDF5"}`
                                                }}
                                            >
                                                <div className="flex items-start gap-2">
                                                    <span
                                                        className="w-2 h-2 rounded-full shrink-0 mt-1"
                                                        style={{ background: "#5B9DC9" }}
                                                    />
                                                    <p className="text-sm font-bold text-[#1a3a52] leading-snug">
                                                        {event.title}
                                                    </p>
                                                </div>

                                                {(event.startTime || event.endTime) && (
                                                    <div className="flex items-center gap-1.5 pl-4 text-xs font-mono font-semibold text-[#5B9DC9]">
                                                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
                                                            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
                                                            <path d="M12 7V12L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                                                        </svg>
                                                        {event.startTime}{event.endTime ? ` — ${event.endTime}` : ""}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Loading spinner */}
                    {isLoadingCalendar && (
                        <div className="flex items-center justify-center gap-3 py-6 text-sm font-mono text-[#A9C7E3]">
                            <span
                                className="w-4 h-4 rounded-full border-2 animate-spin"
                                style={{ borderColor: "#A9C7E3", borderTopColor: "#5B9DC9" }}
                            />
                            Loading events…
                        </div>
                    )}

                </div>
            </div>
        </>
    );
}