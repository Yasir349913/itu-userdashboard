"use client";

import React from "react";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import {
    LayoutDashboard,
    Globe,
    MessageCircle,
    Users,
    Settings,
    Cpu,
    LifeBuoy,
    FileText,
    X
} from "lucide-react";
import { useUIStore } from "@/store/sidebar.store";

type NavItem = { path: string; label: string; icon: LucideIcon };


export const navItems: NavItem[] = [
    { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },       // Overview
    { path: "/competetion", label: "Competetions", icon: Globe },           // Domain management
    { path: "/my-registrations", label: "Enrolled Competetions", icon: Users },               // Leads
    { path: "/calendar", label: "Taakra Calendar", icon: Users },               // Leads
    { path: "/support", label: "Support", icon: LifeBuoy },        // Help/support
    { path: "/profile", label: "Profile", icon: Settings },        // Account/profile
];

export default function Sidebar() {
    const { sidebarOpen, setSidebarOpen } = useUIStore();
    const router = useRouter();
    const pathname = usePathname();

    const handleLinkClick = (path: string) => {
        router.push(path);
        if (window.innerWidth < 1280) setSidebarOpen(false);
    };

    return (
        <>
            <aside
                className={`fixed left-0 top-0 h-screen w-64  border-r border-gray-200 z-40 transition-transform duration-300 overflow-y-auto hide-scrollbar bg-[#fff] text-black
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} xl:translate-x-0`}
            >
                {/* Header */}
                <div className="px-4 py-2">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden ">
                                <Image
                                    src="/logo.png"
                                    alt="Taakra Logo"
                                    width={56}
                                    height={56}
                                    className="object-contain"
                                />
                            </div>
                            <div>
                                <h1 className="text-lg font-bold text-[rgb(var(--foreground))]">TAAKRA</h1>
                                <p className="text-xs text-[rgb(var(--text-muted))]">User Portal</p>
                            </div>
                        </div>
                        <button
                            className="p-1 rounded hover:bg-[rgb(var(--surface-muted))] xl:hidden transition-colors"
                            onClick={() => setSidebarOpen(false)}
                        >
                            <X size={16} className="text-[rgb(var(--text-muted))]" />
                        </button>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="p-3">
                    <div className="space-y-1">
                        {navItems.map(({ path, label, icon: Icon }) => {
                            const isActive = pathname === path;
                            return (
                                <button
                                    key={path}
                                    onClick={() => handleLinkClick(path)}
                                    className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg transition-colors text-left relative
                    ${isActive
                                            ? "bg-[rgb(var(--primary-light-3))] text-[rgb(var(--primary))] border border-[rgb(var(--border))]"
                                            : "text-[rgb(var(--text-muted))] hover:bg-[rgb(var(--surface-muted))] hover:text-[rgb(var(--foreground))]"
                                        }`}
                                >
                                    <Icon size={20} className={isActive ? "text-[rgb(var(--primary))]" : "text-[rgb(var(--text-muted))]"} />
                                    <span className="font-medium text-base">{label}</span>
                                    {isActive && <div className="ml-auto w-1.5 h-1.5 bg-[rgb(var(--primary))] rounded-full"></div>}
                                </button>
                            );
                        })}
                    </div>
                </nav>

                {/* Footer */}
                <div className="absolute bottom-0 left-0 right-0 p-4 py-2 border-t border-[rgb(var(--border))] bg-[rgb(var(--surface))]">
                    <div className="text-xs text-[rgb(var(--text-muted))] text-center">Developed By DevXcript</div>
                </div>
            </aside>

            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-30 xl:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}
        </>
    );
}
