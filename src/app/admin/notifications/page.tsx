"use client";

import { useState } from "react";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "next/navigation";
import { Bell, Send, Users, User } from "lucide-react";

type NotifType = "all" | "specific";

interface SentNotif {
    id: string;
    title: string;
    message: string;
    target: string;
    sentAt: string;
}

const SENT_HISTORY: SentNotif[] = [
    { id: "n1", title: "Platform Maintenance",    message: "We will be down for maintenance on Sunday 2am–4am.",       target: "All Users", sentAt: "2025-05-06 10:30" },
    { id: "n2", title: "New Competition Added",   message: "Hackathon 2025 registrations are now open!",               target: "All Users", sentAt: "2025-05-05 14:00" },
    { id: "n3", title: "Registration Approved",   message: "Your registration for Design Sprint has been approved.",   target: "sara@example.com", sentAt: "2025-05-04 09:15" },
];

export default function AdminNotificationsPage() {
    const router = useRouter();
    const logout = useAuthStore((s) => s.logout);
    const user   = useAuthStore((s) => s.user);

    const [target, setTarget]   = useState<NotifType>("all");
    const [email, setEmail]     = useState("");
    const [title, setTitle]     = useState("");
    const [message, setMessage] = useState("");
    const [sent, setSent]       = useState(false);
    const [history, setHistory] = useState(SENT_HISTORY);

    const handleLogout = async () => {
        await logout();
        router.replace("/sign-in");
    };

    const handleSend = () => {
        if (!title.trim() || !message.trim()) return;
        if (target === "specific" && !email.trim()) return;

        const newNotif: SentNotif = {
            id: `n${Date.now()}`,
            title:  title.trim(),
            message: message.trim(),
            target: target === "all" ? "All Users" : email.trim(),
            sentAt: new Date().toLocaleString("en-PK", { hour12: false }).replace(",", ""),
        };

        setHistory((prev) => [newNotif, ...prev]);
        setTitle("");
        setMessage("");
        setEmail("");
        setSent(true);
        setTimeout(() => setSent(false), 2500);
    };

    return (
        <div className="flex-1 p-7">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <p className="text-[10px] font-mono tracking-widest text-primary mb-1">ADMIN PANEL</p>
                    <h1 className="text-2xl font-bold text-primary-navy">Notifications</h1>
                </div>
                <div className="flex items-center gap-3">
                    <span className="text-[11px] font-mono text-primary-soft">{user?.email}</span>
                    <button
                        onClick={handleLogout}
                        className="text-[11px] font-semibold font-mono px-3 py-1.5 rounded-full bg-snow-soft text-primary-navy hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                        Logout
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-[1fr_400px] gap-4">
                {/* Send form */}
                <div className="bg-white rounded-2xl border border-snow-soft shadow-sm p-5 flex flex-col gap-4">
                    <div className="flex items-center gap-2 mb-1">
                        <Bell size={15} className="text-primary-soft" />
                        <p className="text-[9px] font-mono tracking-widest text-primary-soft">SEND NOTIFICATION</p>
                    </div>

                    {/* Target selector */}
                    <div>
                        <p className="text-xs font-semibold text-primary-dark mb-2">Send To</p>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setTarget("all")}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                                    target === "all"
                                        ? "bg-primary-navy text-white border-primary-navy"
                                        : "bg-snow border-snow-soft text-primary-soft hover:text-primary-navy"
                                }`}
                            >
                                <Users size={13} />
                                All Users
                            </button>
                            <button
                                onClick={() => setTarget("specific")}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                                    target === "specific"
                                        ? "bg-primary-navy text-white border-primary-navy"
                                        : "bg-snow border-snow-soft text-primary-soft hover:text-primary-navy"
                                }`}
                            >
                                <User size={13} />
                                Specific User
                            </button>
                        </div>
                    </div>

                    {/* Email input (only for specific) */}
                    {target === "specific" && (
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-primary-dark">User Email</label>
                            <input
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="user@example.com"
                                className="h-10 px-4 rounded-xl border border-snow-soft text-sm text-primary-navy bg-snow outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 placeholder:text-primary-soft"
                            />
                        </div>
                    )}

                    {/* Title */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-primary-dark">Notification Title</label>
                        <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. Platform Maintenance"
                            className="h-10 px-4 rounded-xl border border-snow-soft text-sm text-primary-navy bg-snow outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 placeholder:text-primary-soft"
                        />
                    </div>

                    {/* Message */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-primary-dark">Message</label>
                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Type your notification message here…"
                            rows={4}
                            className="px-4 py-3 rounded-xl border border-snow-soft text-sm text-primary-navy bg-snow outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 placeholder:text-primary-soft resize-none"
                        />
                    </div>

                    {/* Send button */}
                    <div className="flex justify-end">
                        <button
                            onClick={handleSend}
                            disabled={!title.trim() || !message.trim() || (target === "specific" && !email.trim())}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-40 ${
                                sent
                                    ? "bg-green-500 text-white"
                                    : "bg-primary-navy text-white hover:opacity-90"
                            }`}
                        >
                            <Send size={13} />
                            {sent ? "Sent!" : "Send Notification"}
                        </button>
                    </div>
                </div>

                {/* Sent history */}
                <div className="bg-white rounded-2xl border border-snow-soft shadow-sm p-5 flex flex-col gap-3">
                    <p className="text-[9px] font-mono tracking-widest text-primary-soft mb-1">SENT HISTORY</p>
                    <div className="flex flex-col gap-3 overflow-y-auto max-h-[520px]">
                        {history.map((n) => (
                            <div key={n.id} className="p-3.5 rounded-xl bg-snow border border-snow-soft flex flex-col gap-1.5">
                                <div className="flex items-start justify-between gap-2">
                                    <p className="text-sm font-semibold text-primary-navy leading-snug">{n.title}</p>
                                    <span className="text-[9px] font-mono font-semibold px-2 py-0.5 rounded-full bg-primary-navy/10 text-primary-navy shrink-0">
                                        {n.target === "All Users" ? "ALL" : "USER"}
                                    </span>
                                </div>
                                <p className="text-xs text-primary-soft leading-relaxed">{n.message}</p>
                                <div className="flex items-center justify-between mt-1">
                                    <p className="text-[10px] font-mono text-primary-soft">{n.target}</p>
                                    <p className="text-[10px] font-mono text-primary-soft">{n.sentAt}</p>
                                </div>
                            </div>
                        ))}
                        {history.length === 0 && (
                            <p className="text-sm text-primary-soft text-center py-8">No notifications sent yet.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}