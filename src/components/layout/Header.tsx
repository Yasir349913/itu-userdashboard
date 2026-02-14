"use client";

import { useState, useRef, useEffect } from "react";
import { Bell, LogOut, Menu, User2, CheckCheck, Loader2 } from "lucide-react";
import { useUIStore } from "@/store/sidebar.store";
import { useClickOutside } from "@/hooks/useClickOutside";
import { useAuthStore } from "@/store/auth.store";
import { useNotificationStore } from "@/store/notification.store";
import { useNotificationSocket } from "@/hooks/useNotificationSocket";

/* ============================
   HELPERS
============================ */

function timeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
}

function getTypeStyles(type: string) {
    switch (type) {
        case "approval":
            return { dot: "bg-emerald-500", badge: "bg-emerald-50 text-emerald-700 border-emerald-200", label: "Approved" };
        case "rejection":
            return { dot: "bg-red-500", badge: "bg-red-50 text-red-700 border-red-200", label: "Rejected" };
        case "competition":
            return { dot: "bg-blue-500", badge: "bg-blue-50 text-blue-700 border-blue-200", label: "Competition" };
        case "chat":
            return { dot: "bg-purple-500", badge: "bg-purple-50 text-purple-700 border-purple-200", label: "Chat" };
        default:
            return { dot: "bg-gray-400", badge: "bg-gray-50 text-gray-600 border-gray-200", label: "System" };
    }
}

/* ============================
   NOTIFICATION DROPDOWN
============================ */

function NotificationDropdown({ onClose }: { onClose: () => void }) {
    const { notifications, isLoading, unreadCount, fetchNotifications, markAsRead, markAllAsRead } = useNotificationStore();

    useEffect(() => {
        fetchNotifications();
    }, []);

    return (
        <div className="absolute right-0 mt-2 w-[360px] bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-900">Notifications</span>
                    {unreadCount > 0 && (
                        <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold rounded-full bg-red-500 text-white min-w-[20px]">
                            {unreadCount > 99 ? "99+" : unreadCount}
                        </span>
                    )}
                </div>
                {unreadCount > 0 && (
                    <button
                        onClick={markAllAsRead}
                        className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium transition-colors"
                    >
                        <CheckCheck size={13} />
                        Mark all read
                    </button>
                )}
            </div>

            {/* List */}
            <div className="overflow-y-auto max-h-[400px]">
                {isLoading ? (
                    <div className="flex items-center justify-center py-10">
                        <Loader2 size={20} className="animate-spin text-gray-400" />
                    </div>
                ) : notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                        <Bell size={32} className="mb-2 opacity-30" />
                        <p className="text-sm">No notifications yet</p>
                    </div>
                ) : (
                    <ul className="divide-y divide-gray-50">
                        {notifications.map((n) => {
                            const styles = getTypeStyles(n.type);
                            return (
                                <li
                                    key={n._id}
                                    onClick={() => !n.isRead && markAsRead(n._id)}
                                    className={`flex gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-gray-50 ${!n.isRead ? "bg-blue-50/40" : ""}`}
                                >
                                    <div className="flex-shrink-0 mt-1.5">
                                        <span className={`block w-2 h-2 rounded-full ${!n.isRead ? styles.dot : "bg-gray-300"}`} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <p className={`text-sm font-medium leading-snug ${!n.isRead ? "text-gray-900" : "text-gray-600"}`}>
                                                {n.title}
                                            </p>
                                            <span className={`flex-shrink-0 text-[10px] font-medium px-1.5 py-0.5 rounded-full border ${styles.badge}`}>
                                                {styles.label}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2 leading-relaxed">{n.message}</p>
                                        <p className="text-[10px] text-gray-400 mt-1">{timeAgo(n.createdAt)}</p>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
                <div className="border-t border-gray-100 px-4 py-2.5 text-center">
                    <button className="text-xs text-blue-600 hover:text-blue-800 font-medium transition-colors">
                        View all notifications
                    </button>
                </div>
            )}
        </div>
    );
}

/* ============================
   HEADER
============================ */

export default function Header() {
    const { toggleSidebar } = useUIStore();
    const { user, logout } = useAuthStore();
    const { unreadCount, fetchUnreadCount } = useNotificationStore();

    const [showNotifications, setShowNotifications] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);

    const bellRef = useRef<HTMLDivElement>(null);
    const userRef = useRef<HTMLDivElement>(null);

    useClickOutside(bellRef, () => setShowNotifications(false));
    useClickOutside(userRef, () => setShowUserMenu(false));

    // 🔌 Real-time notifications
    useNotificationSocket();

    // Fetch initial unread count on mount
    useEffect(() => {
        fetchUnreadCount();
    }, [fetchUnreadCount]);

    return (
        <header className="sticky bg-white top-0 z-50 h-16 flex items-center justify-between px-6 border-b border-gray-200 text-black">
            {/* Left */}
            <div className="flex items-center gap-4">
                <button
                    className="xl:hidden p-1.5 rounded-md hover:bg-gray-100 transition-colors"
                    onClick={toggleSidebar}
                    aria-label="Toggle sidebar"
                >
                    <Menu size={18} />
                </button>
                <h2 className="text-lg font-semibold">Dashboard</h2>
            </div>

            {/* Right */}
            <div className="flex items-center gap-2">

                {/* 🔔 Bell */}
                <div className="relative" ref={bellRef}>
                    <button
                        onClick={() => { setShowNotifications((prev) => !prev); setShowUserMenu(false); }}
                        className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
                        aria-label="Notifications"
                    >
                        <Bell size={18} className="text-gray-600" />
                        {unreadCount > 0 && (
                            <span className="absolute top-1 right-1 flex items-center justify-center min-w-[16px] h-4 px-0.5 text-[10px] font-bold rounded-full bg-red-500 text-white leading-none">
                                {unreadCount > 99 ? "99+" : unreadCount}
                            </span>
                        )}
                    </button>

                    {showNotifications && (
                        <NotificationDropdown onClose={() => setShowNotifications(false)} />
                    )}
                </div>

                {/* User menu */}
                <div className="relative" ref={userRef}>
                    <div
                        onClick={() => { setShowUserMenu(!showUserMenu); setShowNotifications(false); }}
                        className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-100 rounded-md cursor-pointer transition-colors"
                    >
                        <div className="hidden sm:block text-left">
                            <p className="text-sm font-medium max-w-[120px] truncate">{user?.fullName}</p>
                            <p className="text-xs text-gray-400 max-w-[120px] truncate">{user?.email}</p>
                        </div>
                        <div className="sm:hidden">
                            <p className="text-sm font-medium">{user?.fullName?.split(" ")[0]}</p>
                        </div>
                    </div>

                    {showUserMenu && (
                        <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 shadow-lg rounded-lg py-1 z-50">
                            <div className="sm:hidden px-3 py-2 border-b border-gray-100">
                                <p className="text-sm font-medium">{user?.fullName}</p>
                                <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                            </div>
                            <button className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                                <User2 size={14} className="mr-2 text-gray-400" />
                                View Profile
                            </button>
                            <button
                                onClick={logout}
                                className="flex items-center w-full px-3 py-2 text-sm text-red-500 hover:bg-gray-50 transition-colors"
                            >
                                <LogOut size={14} className="mr-2" />
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}