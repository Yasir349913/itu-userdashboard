"use client";

import { useState, useRef, useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "next/navigation";

const SAMPLE_THREADS = [
    {
        id: "1", user: "Ali Hassan", email: "ali@example.com", avatar: "AH",
        lastMessage: "I can't register for the hackathon, getting an error.",
        time: "2m ago", unread: 2, status: "open",
        messages: [
            { id: "m1", from: "user",  text: "Hi, I'm having trouble registering for Hackathon 2025.", time: "10:32 AM" },
            { id: "m2", from: "user",  text: "I can't register for the hackathon, getting an error.",   time: "10:33 AM" },
        ],
    },
    {
        id: "2", user: "Sara Khan", email: "sara@example.com", avatar: "SK",
        lastMessage: "Is the payment refundable if I withdraw?",
        time: "15m ago", unread: 1, status: "open",
        messages: [
            { id: "m3", from: "user", text: "Hello! Is the registration fee refundable?",        time: "10:20 AM" },
            { id: "m4", from: "user", text: "Is the payment refundable if I withdraw?",           time: "10:21 AM" },
        ],
    },
    {
        id: "3", user: "Hamza Raza", email: "hamza@example.com", avatar: "HR",
        lastMessage: "Thanks! Issue resolved ✅",
        time: "1h ago", unread: 0, status: "resolved",
        messages: [
            { id: "m5", from: "user",  text: "My team member can't join.",                                 time: "09:10 AM" },
            { id: "m6", from: "admin", text: "Hi Hamza! Please ask them to re-login and try again.",      time: "09:12 AM" },
            { id: "m7", from: "user",  text: "Thanks! Issue resolved ✅",                                  time: "09:20 AM" },
        ],
    },
];

type Thread  = typeof SAMPLE_THREADS[0];
type Message = Thread["messages"][0];

export default function AdminSupportPage() {
    const router = useRouter();
    const logout = useAuthStore((s) => s.logout);
    const user   = useAuthStore((s) => s.user);

    const [threads, setThreads] = useState(SAMPLE_THREADS);
    const [active, setActive]   = useState<Thread | null>(threads[0]);
    const [input, setInput]     = useState("");
    const bottomRef             = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [active?.messages]);

    const sendMessage = () => {
        if (!input.trim() || !active) return;
        const newMsg: Message = {
            id:   `m${Date.now()}`,
            from: "admin",
            text: input.trim(),
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        setThreads((prev) =>
            prev.map((t) =>
                t.id === active.id
                    ? { ...t, messages: [...t.messages, newMsg], lastMessage: newMsg.text, time: "Just now", unread: 0 }
                    : t,
            ),
        );
        setActive((prev) => prev ? { ...prev, messages: [...prev.messages, newMsg] } : prev);
        setInput("");
    };

    const handleLogout = async () => {
        await logout();
        router.replace("/sign-in");
    };

    const openCount = threads.filter(t => t.status === "open").length;

    return (
        <div className="flex-1 flex flex-col p-7 gap-0">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <p className="text-[10px] font-mono tracking-widest text-primary mb-1">ADMIN PANEL</p>
                    <h1 className="text-2xl font-bold text-primary-navy">Support Chat</h1>
                </div>
                <div className="flex items-center gap-3">
                    <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full bg-red-50 text-red-600">
                        {openCount} open
                    </span>
                    <span className="text-[11px] font-mono text-primary-soft">{user?.email}</span>
                    <button onClick={handleLogout}
                        className="text-[11px] font-semibold font-mono px-3 py-1.5 rounded-full bg-snow-soft text-primary-navy hover:bg-red-50 hover:text-red-600 transition-colors">
                        Logout
                    </button>
                </div>
            </div>

            {/* Chat layout */}
            <div className="flex gap-3.5 flex-1 h-[calc(100vh-160px)]">
                {/* Thread list */}
                <div className="w-[280px] bg-white rounded-2xl border border-snow-soft shadow-sm flex flex-col overflow-hidden">
                    <div className="p-3 border-b border-snow-soft">
                        <p className="text-[9px] font-mono tracking-widest text-primary-soft">CONVERSATIONS</p>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {threads.map((t) => (
                            <button
                                key={t.id}
                                onClick={() => {
                                    setActive(t);
                                    setThreads(prev => prev.map(x => x.id === t.id ? { ...x, unread: 0 } : x));
                                }}
                                className={`w-full text-left px-3 py-3 border-b border-snow-soft transition-colors flex items-start gap-2.5 ${
                                    active?.id === t.id ? "bg-snow" : "hover:bg-snow/60"
                                }`}
                            >
                                <div className="w-9 h-9 rounded-full bg-primary-navy text-white text-xs font-bold flex items-center justify-center shrink-0">
                                    {t.avatar}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm font-semibold text-primary-navy truncate">{t.user}</p>
                                        <p className="text-[10px] text-primary-soft ml-1 shrink-0">{t.time}</p>
                                    </div>
                                    <p className="text-xs text-primary-soft truncate mt-0.5">{t.lastMessage}</p>
                                    <div className="flex items-center gap-1.5 mt-1">
                                        <span className={`text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded-full ${
                                            t.status === "open" ? "bg-green-50 text-green-700" : "bg-snow-soft text-primary-soft"
                                        }`}>
                                            {t.status.toUpperCase()}
                                        </span>
                                        {t.unread > 0 && (
                                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-red-500 text-white">
                                                {t.unread}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Chat area */}
                {active ? (
                    <div className="flex-1 bg-white rounded-2xl border border-snow-soft shadow-sm flex flex-col overflow-hidden">
                        <div className="px-5 py-3.5 border-b border-snow-soft flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-full bg-primary-navy text-white text-xs font-bold flex items-center justify-center">
                                    {active.avatar}
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-primary-navy">{active.user}</p>
                                    <p className="text-xs text-primary-soft">{active.email}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setThreads(prev => prev.map(t => t.id === active.id ? { ...t, status: t.status === "open" ? "resolved" : "open" } : t))}
                                className={`text-[10px] font-mono font-semibold px-2.5 py-1 rounded-lg transition-all ${
                                    active.status === "open"
                                        ? "bg-green-50 text-green-700 hover:bg-green-100"
                                        : "bg-snow-soft text-primary-soft hover:text-primary-navy"
                                }`}
                            >
                                {active.status === "open" ? "Mark Resolved" : "Reopen"}
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3">
                            {active.messages.map((msg) => (
                                <div key={msg.id} className={`flex ${msg.from === "admin" ? "justify-end" : "justify-start"}`}>
                                    <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${
                                        msg.from === "admin"
                                            ? "bg-primary-navy text-white"
                                            : "bg-snow border border-snow-soft text-primary-navy"
                                    }`}>
                                        <p className="text-sm leading-relaxed">{msg.text}</p>
                                        <p className={`text-[9px] font-mono mt-1 ${msg.from === "admin" ? "text-white/60" : "text-primary-soft"}`}>
                                            {msg.time}
                                        </p>
                                    </div>
                                </div>
                            ))}
                            <div ref={bottomRef} />
                        </div>

                        <div className="px-5 py-4 border-t border-snow-soft flex items-center gap-2">
                            <input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                                placeholder="Type a reply…"
                                className="flex-1 h-10 px-4 rounded-xl border border-snow-soft text-sm text-primary-navy bg-snow outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 placeholder:text-primary-soft"
                            />
                            <button
                                onClick={sendMessage}
                                disabled={!input.trim()}
                                className="h-10 px-4 rounded-xl text-sm font-semibold bg-primary-navy text-white hover:opacity-90 disabled:opacity-40 transition-all"
                            >
                                Send
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 bg-white rounded-2xl border border-snow-soft shadow-sm flex items-center justify-center">
                        <p className="text-sm text-primary-soft">Select a conversation</p>
                    </div>
                )}
            </div>
        </div>
    );
}