"use client";

import { useState } from "react";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "next/navigation";

const SAMPLE_USERS = [
    { id: "1", name: "Ali Hassan",     email: "ali@example.com",    role: "user",  status: "active",  joined: "2025-01-10", competitions: 4 },
    { id: "2", name: "Sara Khan",      email: "sara@example.com",   role: "user",  status: "active",  joined: "2025-02-14", competitions: 2 },
    { id: "3", name: "Hamza Raza",     email: "hamza@example.com",  role: "admin", status: "active",  joined: "2024-12-01", competitions: 0 },
    { id: "4", name: "Zara Malik",     email: "zara@example.com",   role: "user",  status: "blocked", joined: "2025-03-05", competitions: 1 },
    { id: "5", name: "Usman Tariq",    email: "usman@example.com",  role: "user",  status: "active",  joined: "2025-04-20", competitions: 6 },
    { id: "6", name: "Ayesha Siddiq",  email: "ayesha@example.com", role: "user",  status: "active",  joined: "2025-05-01", competitions: 3 },
];

const STATUS_BADGE: Record<string, string> = {
    active:  "bg-green-50 text-green-700",
    blocked: "bg-red-50 text-red-600",
};

const ROLE_BADGE: Record<string, string> = {
    admin: "bg-primary-navy/10 text-primary-navy",
    user:  "bg-snow-soft text-primary-soft",
};

export default function AdminUsersPage() {
    const router = useRouter();
    const logout = useAuthStore((s) => s.logout);
    const user   = useAuthStore((s) => s.user);

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<"all" | "active" | "blocked">("all");
    const [users,  setUsers]  = useState(SAMPLE_USERS);

    const filtered = users.filter((u) => {
        const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
                            u.email.toLowerCase().includes(search.toLowerCase());
        const matchFilter = filter === "all" || u.status === filter;
        return matchSearch && matchFilter;
    });

    const toggleBlock = (id: string) => {
        setUsers((prev) =>
            prev.map((u) =>
                u.id === id
                    ? { ...u, status: u.status === "active" ? "blocked" : "active" }
                    : u,
            ),
        );
    };

    const handleLogout = async () => {
        await logout();
        router.replace("/sign-in");
    };

    return (
        <div className="flex-1 p-7">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <p className="text-[10px] font-mono tracking-widest text-primary mb-1">ADMIN PANEL</p>
                    <h1 className="text-2xl font-bold text-primary-navy">User Management</h1>
                </div>
                <div className="flex items-center gap-3">
                    <span className="text-[11px] font-mono text-primary-soft">{user?.email}</span>
                    <button onClick={handleLogout}
                        className="text-[11px] font-semibold font-mono px-3 py-1.5 rounded-full bg-snow-soft text-primary-navy hover:bg-red-50 hover:text-red-600 transition-colors">
                        Logout
                    </button>
                </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3.5 mb-5">
                {[
                    { label: "Total Users", value: users.length,                                    icon: "👥" },
                    { label: "Active",      value: users.filter(u => u.status === "active").length,  icon: "🟢" },
                    { label: "Blocked",     value: users.filter(u => u.status === "blocked").length, icon: "⛔" },
                ].map((s) => (
                    <div key={s.label} className="bg-white rounded-2xl border border-snow-soft p-4 flex items-center gap-3 shadow-sm">
                        <span className="text-2xl">{s.icon}</span>
                        <div>
                            <p className="text-[10px] font-mono tracking-widest text-primary-soft">{s.label}</p>
                            <p className="text-xl font-bold text-primary-navy">{s.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-snow-soft shadow-sm overflow-hidden">
                <div className="flex items-center gap-3 p-4 border-b border-snow-soft">
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by name or email…"
                        className="flex-1 h-9 px-3 rounded-xl border border-snow-soft text-sm text-primary-navy bg-snow outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 placeholder:text-primary-soft"
                    />
                    {(["all", "active", "blocked"] as const).map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold font-mono transition-all ${
                                filter === f
                                    ? "bg-primary-navy text-white"
                                    : "bg-snow-soft text-primary-soft hover:text-primary-navy"
                            }`}
                        >
                            {f.toUpperCase()}
                        </button>
                    ))}
                </div>

                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-snow-soft">
                            {["Name", "Email", "Role", "Status", "Joined", "Competitions", "Actions"].map((h) => (
                                <th key={h} className="text-left px-4 py-3 text-[10px] font-mono tracking-widest text-primary-soft">
                                    {h.toUpperCase()}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((u) => (
                            <tr key={u.id} className="border-b border-snow-soft last:border-0 hover:bg-snow/50 transition-colors">
                                <td className="px-4 py-3 font-semibold text-primary-navy">{u.name}</td>
                                <td className="px-4 py-3 text-primary-soft">{u.email}</td>
                                <td className="px-4 py-3">
                                    <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full ${ROLE_BADGE[u.role]}`}>
                                        {u.role.toUpperCase()}
                                    </span>
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full ${STATUS_BADGE[u.status]}`}>
                                        {u.status.toUpperCase()}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-primary-soft">{u.joined}</td>
                                <td className="px-4 py-3 text-primary-navy font-medium">{u.competitions}</td>
                                <td className="px-4 py-3">
                                    <button
                                        onClick={() => toggleBlock(u.id)}
                                        className={`text-[10px] font-mono font-semibold px-2.5 py-1 rounded-lg transition-all ${
                                            u.status === "active"
                                                ? "bg-red-50 text-red-600 hover:bg-red-100"
                                                : "bg-green-50 text-green-700 hover:bg-green-100"
                                        }`}
                                    >
                                        {u.status === "active" ? "Block" : "Unblock"}
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {filtered.length === 0 && (
                            <tr>
                                <td colSpan={7} className="px-4 py-10 text-center text-sm text-primary-soft">
                                    No users found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}