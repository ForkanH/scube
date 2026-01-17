"use client";

import { useState, useEffect } from "react";
import {
    Landmark,
    CreditCard,
    Plus,
    Pencil,
    Trash2,
    Loader2,
    Search,
    TrendingUp,
    TrendingDown,
    Save,
    X,
    ShieldCheck
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useToast } from "@/components/Toast";
import { motion, AnimatePresence } from "framer-motion";

interface Bank {
    id: string;
    accountName: string;
    accountNumber: string;
    bankName: string;
    balance: number;
}

interface BankStats {
    credit: number;
    debit: number;
}

export default function BanksPage() {
    const { showToast } = useToast();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [banks, setBanks] = useState<Bank[]>([]);
    const [bankStats, setBankStats] = useState<Record<string, BankStats>>({});
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [searchQuery, setSearchQuery] = useState("");

    // Modal state
    const [showModal, setShowModal] = useState(false);
    const [editingBank, setEditingBank] = useState<Bank | null>(null);
    const [formData, setFormData] = useState({
        id: "",
        accountName: "",
        accountNumber: "",
        bankName: "",
        balance: "0",
    });

    useEffect(() => {
        fetchCurrentUser();
        fetchBanks();
        fetchStats();
    }, []);

    const fetchCurrentUser = async () => {
        try {
            const res = await fetch("/api/auth/me");
            const data = await res.json();
            if (data.user) setCurrentUser(data.user);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchBanks = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/banks");
            const data = await res.json();
            setBanks(data.data || []);
        } catch (error) {
            showToast("Failed to fetch bank accounts", "error");
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const res = await fetch("/api/reports/summary");
            const data = await res.json();
            // derive stats if needed
        } catch (error) {
            console.error(error);
        }
    };

    const handleOpenModal = (bank?: Bank) => {
        if (bank) {
            setEditingBank(bank);
            setFormData({
                id: bank.id,
                accountName: bank.accountName,
                accountNumber: bank.accountNumber,
                bankName: bank.bankName,
                balance: bank.balance.toString(),
            });
        } else {
            setEditingBank(null);
            setFormData({
                id: "",
                accountName: "",
                accountNumber: "",
                bankName: "",
                balance: "0",
            });
        }
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        const method = editingBank ? "PUT" : "POST";
        const url = editingBank ? `/api/banks/${editingBank.id}` : "/api/banks";

        try {
            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    balance: parseFloat(formData.balance)
                }),
            });

            const result = await res.json();

            if (res.ok) {
                showToast(`Account ${editingBank ? "updated" : "created"} successfully`, "success");
                setShowModal(false);
                fetchBanks();
            } else {
                showToast(result.error || "Failed to save bank account", "error");
            }
        } catch (error) {
            showToast("An error occurred", "error");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this bank account?")) return;

        try {
            const res = await fetch(`/api/banks/${id}`, { method: "DELETE" });
            const result = await res.json();

            if (res.ok) {
                showToast("Account deleted successfully", "success");
                fetchBanks();
            } else {
                showToast(result.error || "Failed to delete account", "error");
            }
        } catch (error) {
            showToast("An error occurred", "error");
        }
    };

    const filteredBanks = banks.filter((b) =>
        b.accountName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.bankName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.accountNumber.includes(searchQuery)
    );

    const isManagementAllowed = currentUser && ["SUPER_ADMIN", "DIRECTOR", "ADMIN"].includes(currentUser.role);

    if (loading && banks.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="animate-spin text-scube-primary" size={40} />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-foreground flex items-center gap-3 font-display">
                        <div className="p-2 bg-scube-primary/10 rounded-xl">
                            <Landmark className="text-scube-primary" size={28} />
                        </div>
                        Financial Accounts
                    </h1>
                    <p className="text-muted-foreground font-medium mt-1">
                        Manage corporate bank accounts and monitor liquidity
                    </p>
                </div>
                {isManagementAllowed && (
                    <button
                        onClick={() => handleOpenModal()}
                        className="btn-primary h-12 px-6 flex items-center gap-2 shadow-lg shadow-scube-primary/20"
                    >
                        <Plus size={20} />
                        Register Account
                    </button>
                )}
            </div>

            {/* Toolbar */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50" size={20} />
                <input
                    type="text"
                    placeholder="Search accounts by name, bank or number..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="input-field pl-12 h-14 text-base"
                />
            </div>

            {/* Bank Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                    {filteredBanks.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="col-span-full card text-center py-24 flex flex-col items-center border-dashed"
                        >
                            <div className="w-20 h-20 bg-slate-100 dark:bg-white/5 rounded-full flex items-center justify-center mb-6">
                                <Landmark className="text-muted-foreground/20" size={40} />
                            </div>
                            <p className="text-muted-foreground text-lg font-bold font-display italic">No accounts found.</p>
                            <button onClick={() => setSearchQuery("")} className="mt-4 text-scube-primary font-black uppercase text-xs tracking-widest hover:underline">Clear Search</button>
                        </motion.div>
                    ) : (
                        filteredBanks.map((bank) => {
                            const stats = bankStats[bank.id] || { credit: 0, debit: 0 };
                            const balance = (bank.balance || 0) + stats.credit - stats.debit;

                            return (
                                <motion.div
                                    key={bank.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    className="card hover:border-scube-primary/30 transition-all group relative overflow-hidden flex flex-col"
                                >
                                    {/* Action Overlays */}
                                    {isManagementAllowed && (
                                        <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                            <button
                                                onClick={() => handleOpenModal(bank)}
                                                className="p-2 bg-background border border-border rounded-lg text-muted-foreground hover:text-scube-primary hover:border-scube-primary/30 shadow-sm transition-all"
                                            >
                                                <Pencil size={14} />
                                            </button>
                                            {currentUser.role === "SUPER_ADMIN" && (
                                                <button
                                                    onClick={() => handleDelete(bank.id)}
                                                    className="p-2 bg-background border border-border rounded-lg text-muted-foreground hover:text-red-500 hover:border-red-500/30 shadow-sm transition-all"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            )}
                                        </div>
                                    )}

                                    <div className="flex items-start gap-4 mb-6">
                                        <div className="p-4 rounded-2xl bg-scube-primary/10 group-hover:bg-scube-primary/20 transition-all border border-scube-primary/10">
                                            <CreditCard className="text-scube-primary" size={28} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-xl font-bold text-foreground truncate font-display group-hover:text-scube-primary transition-colors leading-tight">
                                                {bank.accountName}
                                            </h3>
                                            <p className="text-muted-foreground text-sm font-medium mt-1 uppercase tracking-wider">{bank.bankName}</p>
                                        </div>
                                    </div>

                                    <div className="mb-6">
                                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2 font-mono ml-1">Account Number</p>
                                        <div className="bg-slate-50 dark:bg-white/5 p-3 rounded-xl border border-border flex items-center justify-between group/number">
                                            <p className="font-mono font-bold text-foreground tracking-widest text-sm">
                                                {bank.accountNumber}
                                            </p>
                                            <ShieldCheck size={16} className="text-scube-primary/40 group-hover/number:text-scube-primary transition-colors" />
                                        </div>
                                    </div>

                                    {/* Financial Summary */}
                                    <div className="grid grid-cols-2 gap-4 pt-6 border-t border-border mt-auto">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-1.5 text-muted-foreground text-[10px] font-black uppercase tracking-widest font-mono">
                                                <TrendingUp size={10} className="text-scube-primary" /> Deposits
                                            </div>
                                            <p className="text-scube-primary font-black font-mono text-base">
                                                {formatCurrency(stats.credit)}
                                            </p>
                                        </div>
                                        <div className="space-y-1 text-right">
                                            <div className="flex items-center justify-end gap-1.5 text-muted-foreground text-[10px] font-black uppercase tracking-widest font-mono">
                                                <TrendingDown size={10} className="text-foreground" /> Withdrawals
                                            </div>
                                            <p className="text-foreground font-black font-mono text-base">
                                                {formatCurrency(stats.debit)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4 p-5 bg-scube-primary/5 rounded-2xl border border-scube-primary/10 flex items-center justify-between">
                                        <div>
                                            <p className="text-muted-foreground text-[10px] font-black uppercase tracking-widest mb-1 font-mono">Closing Balance</p>
                                            <p className={`font-black text-2xl font-mono ${balance >= 0 ? "text-foreground" : "text-red-500"}`}>
                                                {formatCurrency(balance)}
                                            </p>
                                        </div>
                                        <div className="h-10 w-10 bg-scube-primary/10 rounded-full flex items-center justify-center">
                                            <div className="h-2 w-2 bg-scube-primary rounded-full animate-pulse" />
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })
                    )}
                </AnimatePresence>
            </div>

            {/* Bank Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="card w-full max-w-md !p-0 shadow-2xl relative overflow-hidden rounded-2xl border-none"
                        >
                            <div className="p-6 bg-scube-primary/5 border-b border-border flex items-center justify-between">
                                <div>
                                    <h2 className="text-xl font-bold text-foreground flex items-center gap-3 font-display">
                                        <Landmark className="text-scube-primary" size={24} />
                                        {editingBank ? "Update Bank Account" : "Register New Account"}
                                    </h2>
                                    <p className="text-muted-foreground text-xs font-medium mt-1">Setup banking details for corporate treasury</p>
                                </div>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="p-2 rounded-full hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-8 space-y-6 bg-card">
                                {!editingBank && (
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">
                                            Account Tracker ID
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.id}
                                            onChange={(e) => setFormData({ ...formData, id: e.target.value.toUpperCase() })}
                                            className="input-field h-12 font-mono"
                                            placeholder="e.g., BK-SCB-01"
                                        />
                                        <p className="text-[9px] text-muted-foreground italic ml-1">Unique internal identifier</p>
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">
                                        Account Holder Name
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.accountName}
                                        onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                                        className="input-field h-12"
                                        placeholder="e.g., S Cube Development Ltd."
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">
                                        Bank Name
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.bankName}
                                        onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                                        className="input-field h-12"
                                        placeholder="e.g., Standard Chartered Bank"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">
                                        Account Number
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.accountNumber}
                                        onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                                        className="input-field h-12 font-mono"
                                        placeholder="e.g., 01-1234567-01"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">
                                        Opening Balance (BDT)
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.balance}
                                        onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
                                        className="input-field h-12 font-mono"
                                        placeholder="0.00"
                                        required
                                    />
                                </div>

                                <div className="flex gap-4 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="flex-1 h-12 rounded-xl border border-border text-muted-foreground font-bold hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="flex-1 btn-primary h-12 flex items-center justify-center gap-2 font-black shadow-lg shadow-scube-primary/20"
                                    >
                                        {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                                        {editingBank ? "Update Account" : "Register Account"}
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
