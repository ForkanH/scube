"use client";

import { useState, useEffect } from "react";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import {
    FileText,
    Download,
    Search,
    Filter,
    Loader2,
    Calendar,
    Printer,
    Trash2,
    Eye,
    Plus,
    Landmark,
    Building2,
    Users,
} from "lucide-react";
import CustomSelect from "@/components/CustomSelect";
import CustomDatePicker from "@/components/CustomDatePicker";

export default function VouchersPage() {
    const [transactions, setTransactions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterType, setFilterType] = useState<"ALL" | "VOUCHER" | "RECEIPT">("ALL");
    const [searchTerm, setSearchTerm] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    useEffect(() => {
        fetchTransactions();
    }, []);

    const fetchTransactions = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/reports"); // Reuse reports API or create a dedicated one
            const result = await res.json();
            if (result.success) {
                setTransactions(result.data.transactions);
            }
        } catch (error) {
            console.error("Failed to fetch vouchers:", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredTransactions = transactions.filter(t => {
        const matchesType = filterType === "ALL"
            ? true
            : filterType === "VOUCHER" ? t.type === "DEBIT" : t.type === "CREDIT";

        const matchesSearch = t.project?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.party?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.description?.toLowerCase().includes(searchTerm.toLowerCase());

        return matchesType && matchesSearch;
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[600px]">
                <Loader2 className="animate-spin text-scube-primary" size={48} />
            </div>
        );
    }

    return (
        <div className="space-y-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <div className="p-2.5 md:p-3 bg-scube-primary/10 rounded-xl md:2xl text-scube-primary">
                        <FileText size={24} className="md:w-8 md:h-8" />
                    </div>
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display tracking-tight">Voucher Management</h1>
                        <p className="text-xs md:text-muted-foreground font-medium mt-1 uppercase tracking-widest italic">Centralized Fiscal Documentation</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button className="btn-primary flex items-center justify-center gap-3 h-12 md:h-14 px-6 md:px-8 font-black uppercase tracking-widest text-[10px] md:text-xs">
                        <Plus size={18} />
                        Issue Document
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="card-minimal bg-secondary/30 dark:bg-white/[0.03] border border-border/40 dark:border-white/5 p-6 md:p-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="md:col-span-2 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                        <input
                            type="text"
                            placeholder="Search by project, party, or description..."
                            className="w-full bg-white/[0.03] border border-white/5 rounded-2xl pl-12 pr-6 h-14 text-sm focus:ring-1 focus:ring-scube-primary/50 outline-none transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="flex gap-2 p-1 bg-white/5 rounded-2xl h-14">
                        {(["ALL", "VOUCHER", "RECEIPT"] as const).map((type) => (
                            <button
                                key={type}
                                onClick={() => setFilterType(type)}
                                className={cn(
                                    "flex-1 rounded-xl text-[10px] font-black uppercase tracking-tighter transition-all",
                                    filterType === type
                                        ? "bg-scube-primary text-white shadow-lg"
                                        : "text-muted-foreground hover:bg-white/5"
                                )}
                            >
                                {type === "ALL" ? "Consolidated" : type === "VOUCHER" ? "Debit Vouchers" : "Money Receipts"}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="p-4 bg-white/5 rounded-2xl flex-1 border border-white/5 flex items-center justify-between cursor-pointer hover:bg-white/[0.08] transition-all">
                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Filter Ledger</span>
                            <Filter size={16} className="text-scube-primary" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Document List */}
            <div className="card border-border/40 dark:border-white/5 shadow-2xl overflow-hidden bg-white dark:bg-[#0A0A0A] p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-secondary/30 dark:bg-white/[0.02]">
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest italic">Document ID</th>
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest italic">Issuance Date</th>
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest italic">Entity / Reference</th>
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest italic text-right">Valuation</th>
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest italic text-center">Status</th>
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest italic text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border dark:divide-white/5">
                            {filteredTransactions.map((t) => (
                                <tr key={t.id} className="hover:bg-secondary/20 dark:hover:bg-white/[0.03] transition-colors group">
                                    <td className="px-8 py-6">
                                        <span className="text-xs font-mono font-bold text-scube-primary uppercase">
                                            {t.type === 'DEBIT' ? 'VOUCH' : 'RECPT'}-{t.id.slice(-6)}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className="text-sm font-medium text-foreground">{formatDate(t.date)}</span>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-bold text-foreground">
                                                {t.project?.name || "General Ledger"}
                                            </span>
                                            <span className="text-[10px] text-muted-foreground italic">
                                                {t.party?.name || "Direct Operating Expense"}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <span className="text-sm font-black font-mono text-foreground">
                                            {formatCurrency(t.amount)}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <span className={cn(
                                            "px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border",
                                            t.status === "APPROVED" || t.status === "PAID"
                                                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                                                : t.status === "PENDING"
                                                    ? "bg-amber-500/10 border-amber-500/20 text-amber-500"
                                                    : "bg-rose-500/10 border-rose-500/20 text-rose-500"
                                        )}>
                                            {t.status}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center justify-end gap-2">
                                            <button className="p-2 bg-white/5 rounded-lg text-muted-foreground hover:text-scube-primary hover:bg-scube-primary/10 transition-all">
                                                <Eye size={16} />
                                            </button>
                                            <button className="p-2 bg-white/5 rounded-lg text-muted-foreground hover:text-scube-primary hover:bg-scube-primary/10 transition-all">
                                                <Download size={16} />
                                            </button>
                                            <button className="p-2 bg-white/5 rounded-lg text-rose-500/60 hover:text-rose-500 hover:bg-rose-500/10 transition-all">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
