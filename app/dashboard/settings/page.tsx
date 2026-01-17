"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    Settings as SettingsIcon,
    User,
    Lock,
    Shield,
    Save,
    Loader2,
    Eye,
    EyeOff,
} from "lucide-react";
import { useToast } from "@/components/Toast";
import { motion } from "framer-motion";

interface UserData {
    id: string;
    name: string;
    email: string;
    role: string;
}

export default function SettingsPage() {
    const router = useRouter();
    const { showToast } = useToast();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<"profile" | "security">("profile");
    const [currentUser, setCurrentUser] = useState<UserData | null>(null);

    // Profile form
    const [profileData, setProfileData] = useState({ name: "", email: "" });

    // Password form
    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });
    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false,
    });

    useEffect(() => {
        fetchCurrentUser();
    }, []);

    const fetchCurrentUser = async () => {
        try {
            const res = await fetch("/api/auth/me");
            const data = await res.json();
            if (data.user) {
                setCurrentUser(data.user);
                setProfileData({ name: data.user.name, email: data.user.email });
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const res = await fetch("/api/auth/update-profile", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(profileData),
            });

            const result = await res.json();

            if (result.success) {
                showToast("Profile updated successfully", "success");
                fetchCurrentUser();
            } else {
                showToast(result.error || "Failed to update profile", "error");
            }
        } catch (error) {
            showToast("An error occurred", "error");
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            showToast("Passwords do not match", "error");
            return;
        }

        if (passwordData.newPassword.length < 6) {
            showToast("Password must be at least 6 characters", "error");
            return;
        }

        setSaving(true);

        try {
            const res = await fetch("/api/auth/change-password", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    currentPassword: passwordData.currentPassword,
                    newPassword: passwordData.newPassword,
                }),
            });

            const result = await res.json();

            if (result.success) {
                showToast("Password changed successfully", "success");
                setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
            } else {
                showToast(result.error || "Failed to change password", "error");
            }
        } catch (error) {
            showToast("An error occurred", "error");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="animate-spin text-scube-secondary" size={40} />
            </div>
        );
    }

    const tabs = [
        { id: "profile" as const, label: "Profile", icon: User },
        { id: "security" as const, label: "Security", icon: Lock },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-foreground flex items-center gap-3 font-display">
                    <div className="p-2 bg-scube-primary/10 rounded-xl">
                        <SettingsIcon className="text-scube-primary" />
                    </div>
                    Settings
                </h1>
                <p className="text-muted-foreground font-medium mt-1">
                    Manage your account and system preferences
                </p>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 border-b border-border mb-8">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-6 py-4 border-b-2 transition-all duration-300 font-bold font-display ${activeTab === tab.id
                            ? "border-scube-primary text-scube-primary"
                            : "border-transparent text-muted-foreground hover:text-foreground hover:bg-slate-50 dark:hover:bg-white/5"
                            }`}
                    >
                        <tab.icon size={18} className={activeTab === tab.id ? "text-scube-primary" : "text-muted-foreground"} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Profile Tab */}
            {activeTab === "profile" && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="card max-w-2xl shadow-xl"
                >
                    <div className="mb-8 p-6 bg-scube-primary/5 rounded-xl border border-scube-primary/10">
                        <h2 className="text-xl font-bold text-foreground flex items-center gap-3 font-display">
                            <User className="text-scube-primary" size={24} />
                            Profile Information
                        </h2>
                        <p className="text-muted-foreground text-sm font-medium mt-1">Update your account details and contact info</p>
                    </div>

                    <form onSubmit={handleProfileUpdate} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">
                                Full Name
                            </label>
                            <input
                                type="text"
                                value={profileData.name}
                                onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                className="input-field h-12"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">
                                Email Address
                            </label>
                            <input
                                type="email"
                                value={profileData.email}
                                onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                                className="input-field h-12"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">
                                Account Role
                            </label>
                            <div className="input-field h-12 bg-slate-100 dark:bg-white/5 opacity-70 cursor-not-allowed flex items-center px-4 font-bold border-dashed">
                                {currentUser?.role.replace("_", " ")}
                            </div>
                            <p className="text-[10px] text-muted-foreground font-bold italic mt-2 ml-1">Roles can only be changed by system administrators</p>
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={saving}
                                className="btn-primary h-12 px-8 flex items-center justify-center gap-2 font-black shadow-lg shadow-scube-primary/20"
                            >
                                {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                                Update Profile Account
                            </button>
                        </div>
                    </form>
                </motion.div>
            )}

            {/* Security Tab */}
            {activeTab === "security" && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="card max-w-2xl shadow-xl"
                >
                    <div className="mb-8 p-6 bg-scube-primary/5 rounded-xl border border-scube-primary/10">
                        <h2 className="text-xl font-bold text-foreground flex items-center gap-3 font-display">
                            <Lock className="text-scube-primary" size={24} />
                            Security Settings
                        </h2>
                        <p className="text-muted-foreground text-sm font-medium mt-1">Manage your password and authentication</p>
                    </div>

                    <form onSubmit={handlePasswordChange} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">
                                Current Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPasswords.current ? "text" : "password"}
                                    value={passwordData.currentPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                    className="input-field h-12 pr-12"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPasswords({ ...showPasswords, current: !showPasswords.current })}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                >
                                    {showPasswords.current ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">
                                New Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPasswords.new ? "text" : "password"}
                                    value={passwordData.newPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                    className="input-field h-12 pr-12"
                                    required
                                    minLength={6}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                >
                                    {showPasswords.new ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">
                                Confirm New Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPasswords.confirm ? "text" : "password"}
                                    value={passwordData.confirmPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                    className="input-field h-12 pr-12"
                                    required
                                    minLength={6}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                >
                                    {showPasswords.confirm ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={saving}
                                className="btn-primary h-12 px-8 flex items-center justify-center gap-2 font-black shadow-lg shadow-scube-primary/20"
                            >
                                {saving ? <Loader2 className="animate-spin" size={20} /> : <Shield size={20} />}
                                Update System Password
                            </button>
                        </div>
                    </form>
                </motion.div>
            )}
        </div>
    );
}
