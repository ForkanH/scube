"use client";

import { useState, useEffect } from "react";
import {
    Users as UsersIcon,
    UserPlus,
    Trash2,
    Loader2,
    Shield,
    Mail,
    User,
    Calendar,
    Search,
    Filter,
    Edit3,
    X,
    Save,
    Key,
    UserCircle2
} from "lucide-react";
import { useToast } from "@/components/Toast";
import { motion, AnimatePresence } from "framer-motion";

interface SystemUser {
    id: string;
    name: string;
    email: string;
    role: string;
    createdAt: string;
}

export default function UsersPage() {
    const { showToast } = useToast();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [users, setUsers] = useState<SystemUser[]>([]);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");

    // Modal states
    const [showUserModal, setShowUserModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingUser, setEditingUser] = useState<SystemUser | null>(null);

    // Form states
    const [newUser, setNewUser] = useState({
        name: "",
        email: "",
        password: "",
        role: "EMPLOYEE",
    });

    const [editForm, setEditForm] = useState({
        name: "",
        email: "",
        role: "",
        password: "", // Optional password reset
    });

    useEffect(() => {
        fetchCurrentUser();
        fetchUsers();
    }, []);

    const fetchCurrentUser = async () => {
        try {
            const res = await fetch("/api/auth/me");
            const data = await res.json();
            if (data.user) {
                setCurrentUser(data.user);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/users");
            const data = await res.json();
            if (data.success) {
                setUsers(data.data || []);
            }
        } catch (error) {
            console.error(error);
            showToast("Failed to fetch users", "error");
        } finally {
            setLoading(false);
        }
    };

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const res = await fetch("/api/users", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newUser),
            });

            const result = await res.json();

            if (result.success) {
                showToast("User created successfully", "success");
                setShowUserModal(false);
                setNewUser({ name: "", email: "", password: "", role: "EMPLOYEE" });
                fetchUsers();
            } else {
                showToast(result.error || "Failed to create user", "error");
            }
        } catch (error) {
            showToast("An error occurred", "error");
        } finally {
            setSaving(false);
        }
    };

    const handleEditClick = (user: SystemUser) => {
        setEditingUser(user);
        setEditForm({
            name: user.name,
            email: user.email,
            role: user.role,
            password: "",
        });
        setShowEditModal(true);
    };

    const handleUpdateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingUser) return;
        setSaving(true);

        try {
            const res = await fetch(`/api/users/${editingUser.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(editForm),
            });

            const result = await res.json();

            if (result.success) {
                showToast("User updated successfully", "success");
                setShowEditModal(false);
                fetchUsers();
            } else {
                showToast(result.error || "Failed to update user", "error");
            }
        } catch (error) {
            showToast("An error occurred", "error");
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteUser = async (userId: string) => {
        if (!confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;

        try {
            const res = await fetch(`/api/users/${userId}`, { method: "DELETE" });
            const result = await res.json();

            if (result.success) {
                showToast("User deleted successfully", "success");
                fetchUsers();
            } else {
                showToast(result.error || "Failed to delete user", "error");
            }
        } catch (error) {
            showToast("An error occurred", "error");
        }
    };

    const filteredUsers = users.filter((u) => {
        const matchesSearch =
            u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            u.email.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
        return matchesSearch && matchesRole;
    });

    const getRoleBadge = (role: string) => {
        const base = "px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ";
        switch (role) {
            case "SUPER_ADMIN": return base + "bg-purple-500/10 text-purple-500 border-purple-500/20";
            case "DIRECTOR": return base + "bg-scube-primary/10 text-scube-primary border-scube-primary/20";
            case "ADMIN": return base + "bg-blue-500/10 text-blue-500 border-blue-500/20";
            case "EMPLOYEE": return base + "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
            case "CLIENT": return base + "bg-slate-500/10 text-slate-500 border-slate-500/20";
            default: return base + "bg-gray-500/10 text-gray-500 border-gray-500/20";
        }
    };

    if (loading && users.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <Loader2 className="animate-spin text-scube-primary" size={40} />
                <p className="text-muted-foreground font-black uppercase tracking-widest text-xs">Accessing Directory...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-scube-primary/10 rounded-2xl text-scube-primary">
                        <UsersIcon size={32} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-foreground font-display">Directory</h1>
                        <p className="text-muted-foreground font-medium mt-1">Manage personnel access and organizational hierarchy</p>
                    </div>
                </div>

                {currentUser?.role === "SUPER_ADMIN" && (
                    <button
                        onClick={() => setShowUserModal(true)}
                        className="btn-primary group"
                    >
                        <UserPlus size={20} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        Provision User
                    </button>
                )}
            </div>

            {/* toolbar */}
            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-scube-primary transition-colors" size={18} />
                    <input
                        type="text"
                        placeholder="Search by name or email identity..."
                        className="input-field pl-12 h-12 bg-card/50 backdrop-blur-md"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="input-field h-12 md:w-48 appearance-none bg-card/50 px-6 font-bold uppercase tracking-widest text-[11px]"
                >
                    <option value="ALL">All Authorities</option>
                    <option value="SUPER_ADMIN">Super Admin</option>
                    <option value="DIRECTOR">Director</option>
                    <option value="ADMIN">Admin</option>
                    <option value="EMPLOYEE">Employee</option>
                    <option value="CLIENT">Client</option>
                </select>
            </div>

            {/* Users Grid/Table */}
            <div className="card border-none shadow-2xl overflow-hidden bg-white/5 backdrop-blur-xl p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/5 bg-white/[0.02]">
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Profile</th>
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Credentials</th>
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Authority</th>
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Timeline</th>
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest text-right">Operations</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredUsers.length > 0 ? (
                                filteredUsers.map((user) => (
                                    <tr key={user.id} className="group hover:bg-white/[0.03] transition-colors">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-scube-primary/20 to-scube-secondary/20 flex items-center justify-center text-scube-primary font-black text-sm ring-1 ring-white/10 shadow-sm">
                                                    {user.name.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="font-bold text-foreground text-sm tracking-tight">{user.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <Mail size={14} className="opacity-50" />
                                                <span className="text-sm font-medium">{user.email}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center">
                                                {getRoleBadge(user.role)}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-2 text-[11px] font-medium text-muted-foreground/60">
                                                <Calendar size={12} />
                                                {new Date(user.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                {currentUser?.role === "SUPER_ADMIN" && (
                                                    <>
                                                        <button
                                                            onClick={() => handleEditClick(user)}
                                                            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-scube-primary transition-all active:scale-95"
                                                        >
                                                            <Edit3 size={16} />
                                                        </button>
                                                        {currentUser.id !== user.id && (
                                                            <button
                                                                onClick={() => handleDeleteUser(user.id)}
                                                                className="p-2.5 rounded-xl bg-white/5 hover:bg-red-500/10 text-muted-foreground hover:text-red-500 transition-all active:scale-95"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-8 py-24 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <UserCircle2 className="text-muted-foreground/20" size={64} />
                                            <div>
                                                <p className="text-foreground font-bold">No Personnel Records Found</p>
                                                <p className="text-muted-foreground text-xs mt-1">Adjust your filters or provision a new user access.</p>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create User Modal */}
            <AnimatePresence>
                {showUserModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowUserModal(false)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-lg bg-card border border-white/10 p-8 rounded-3xl shadow-3xl overflow-hidden"
                        >
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-2xl font-bold font-display flex items-center gap-3">
                                    <UserPlus className="text-scube-primary" />
                                    Account Provisioning
                                </h2>
                                <button onClick={() => setShowUserModal(false)} className="p-2 hover:bg-white/5 rounded-full transition-colors text-muted-foreground">
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleCreateUser} className="space-y-6">
                                <div className="space-y-1.5 px-1">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Legal Presence</label>
                                    <div className="relative">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                        <input
                                            type="text"
                                            required
                                            value={newUser.name}
                                            onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                                            className="input-field pl-12 h-13"
                                            placeholder="Full Name"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5 px-1">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Identity Protocol</label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                        <input
                                            type="email"
                                            required
                                            value={newUser.email}
                                            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                                            className="input-field pl-12 h-13"
                                            placeholder="Corporate Email"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5 px-1">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Access Key</label>
                                        <div className="relative">
                                            <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                            <input
                                                type="password"
                                                required
                                                value={newUser.password}
                                                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                                                className="input-field pl-12 h-13 font-mono"
                                                placeholder="••••••••"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5 px-1">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Clearance Level</label>
                                        <div className="relative">
                                            <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                            <select
                                                required
                                                value={newUser.role}
                                                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                                                className="input-field pl-12 h-13 appearance-none font-bold text-xs uppercase"
                                            >
                                                <option value="EMPLOYEE">Employee</option>
                                                <option value="ADMIN">Admin</option>
                                                <option value="DIRECTOR">Director</option>
                                                <option value="SUPER_ADMIN">Super Admin</option>
                                                <option value="CLIENT">Client</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4">
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="w-full btn-primary h-14 font-black uppercase tracking-widest text-sm shadow-xl shadow-scube-primary/20"
                                    >
                                        {saving ? (
                                            <Loader2 className="animate-spin mx-auto" size={24} />
                                        ) : (
                                            "Confirm Creation"
                                        )}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Edit User Modal */}
            <AnimatePresence>
                {showEditModal && editingUser && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowEditModal(false)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-lg bg-card border border-white/10 p-8 rounded-3xl shadow-3xl overflow-hidden"
                        >
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-2xl font-bold font-display flex items-center gap-3">
                                    <Edit3 className="text-scube-primary" />
                                    Modify Profile
                                </h2>
                                <button onClick={() => setShowEditModal(false)} className="p-2 hover:bg-white/5 rounded-full transition-colors text-muted-foreground">
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleUpdateUser} className="space-y-6">
                                <div className="space-y-1.5 px-1">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Legal Presence</label>
                                    <div className="relative">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                        <input
                                            type="text"
                                            required
                                            value={editForm.name}
                                            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                            className="input-field pl-12 h-13"
                                            placeholder="Full Name"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5 px-1">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Identity Protocol</label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                        <input
                                            type="email"
                                            required
                                            value={editForm.email}
                                            onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                                            className="input-field pl-12 h-13"
                                            placeholder="Corporate Email"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5 px-1">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Clearance Level</label>
                                        <div className="relative">
                                            <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                            <select
                                                required
                                                disabled={currentUser?.id === editingUser.id}
                                                value={editForm.role}
                                                onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                                                className="input-field pl-12 h-13 appearance-none font-bold text-xs uppercase disabled:opacity-50"
                                            >
                                                <option value="SUPER_ADMIN">Super Admin</option>
                                                <option value="DIRECTOR">Director</option>
                                                <option value="ADMIN">Admin</option>
                                                <option value="EMPLOYEE">Employee</option>
                                                <option value="CLIENT">Client</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="space-y-1.5 px-1">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Reset Key (Optional)</label>
                                        <div className="relative">
                                            <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                            <input
                                                type="password"
                                                value={editForm.password}
                                                onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                                                className="input-field pl-12 h-13 font-mono"
                                                placeholder="New Password"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4">
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="w-full btn-primary h-14 font-black uppercase tracking-widest text-sm shadow-xl shadow-scube-primary/20 flex items-center justify-center gap-3"
                                    >
                                        {saving ? (
                                            <Loader2 className="animate-spin mx-auto" size={24} />
                                        ) : (
                                            <>
                                                <Save size={20} />
                                                Synchronize Profile
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
