"use client";

import {
    LayoutDashboard,
    Users,
    MessageSquare,
    Bell,
} from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";

const navItems = [
    { name: "Dashboard",     href: "/admin/dashboard",      icon: LayoutDashboard },
    { name: "Users",         href: "/admin/users",           icon: Users },
    { name: "Support",       href: "/admin/support",         icon: MessageSquare },
    { name: "Notifications", href: "/admin/notifications",   icon: Bell },
];

export default function AdminSidebar() {
    const pathname = usePathname();

    return (
        <div className="w-[220px] bg-white border-r border-snow-soft p-4 flex flex-col min-h-screen">
            {/* Logo */}
            <div className="flex items-center gap-2.5 mb-8 px-1">
                <div className="w-8 h-8 rounded-lg bg-primary-navy flex items-center justify-center">
                    <span className="text-white text-xs font-bold">T</span>
                </div>
                <span className="text-[15px] font-bold text-primary-navy tracking-tight">Admin</span>
            </div>

            <p className="text-[9px] font-mono tracking-widest text-primary-soft px-1 mb-3">
                ADMIN PANEL
            </p>

            <nav className="flex flex-col gap-1 flex-1">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                                active
                                    ? "bg-primary-navy text-white shadow-sm"
                                    : "text-primary-soft hover:bg-snow-soft hover:text-primary-navy"
                            }`}
                        >
                            <Icon size={15} />
                            {item.name}
                        </Link>
                    );
                })}
            </nav>

            <div className="border-t border-snow-soft pt-4 mt-4">
                <p className="text-[9px] font-mono text-primary-soft px-1">v1.0.0</p>
            </div>
        </div>
    );
}