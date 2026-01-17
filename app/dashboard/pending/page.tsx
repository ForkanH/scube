"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
    Check,
    X,
    Upload,
    Loader2,
    Filter,
    History as HistoryIcon,
    ClipboardCheck,
    TrendingUp,
    TrendingDown,
    DollarSign,
    Search,
    ChevronDown,
    AlertCircle,
    Download,
    FileText
} from "lucide-react";
import { useToast } from "@/components/Toast";
import DownloadPDFButton from "@/components/DownloadPDFButton";

interface Transaction {
    id: string;
    date: string;
    description: string;
    amount: number;
    status: string;
    type: string;
    remarks?: string;
    project: { id: string, name: string } | null;
    category: { subCategoryName: string } | null;
    party: { name: string } | null;
    voucherNo?: string;
    moneyReceiptNo?: string;
}

interface Project {
    id: string;
    name: string;
}

export default function AdminPendingPage() {
    const router = useRouter();
    const { showToast } = useToast();

    // State
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [activeTab, setActiveTab] = useState<"pending" | "history">("pending");

    // Filters
    const [filterType, setFilterType] = useState<string>("ALL");
    const [filterProject, setFilterProject] = useState<string>("ALL");
    const [searchQuery, setSearchQuery] = useState("");

    // Modals
    const [showPayModal, setShowPayModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
    const [payData, setPayData] = useState({
        transactionRef: "",
        receiptUrl: "",
    });
    const [rejectionNotes, setRejectionNotes] = useState("");

    useEffect(() => {
        fetchData();
        fetchProjects();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const status = activeTab === "pending" ? "PENDING" : "";
            const res = await fetch(`/api/transactions${status ? `?status=${status}` : ""}`);
            const data = await res.json();

            let filteredData = data.data || [];
            if (activeTab === "history") {
                // Filter out pending from history tab if we fetched all
                filteredData = filteredData.filter((t: Transaction) => t.status !== "PENDING");
            }

            setTransactions(filteredData);
        } catch (error) {
            console.error(error);
            showToast("Failed to fetch transactions", "error");
        } finally {
            setLoading(false);
        }
    };

    const fetchProjects = async () => {
        try {
            const res = await fetch("/api/projects");
            const data = await res.json();
            setProjects(data.data || []);
        } catch (error) {
            console.error(error);
        }
    };

    // Filtered Transactions
    const filteredTransactions = useMemo(() => {
        return transactions.filter((t) => {
            const matchType = filterType === "ALL" || t.type === filterType;
            const matchProject = filterProject === "ALL" || t.project?.id === filterProject;
            const matchSearch = !searchQuery ||
                t.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                t.party?.name?.toLowerCase().includes(searchQuery.toLowerCase());

            return matchType && matchProject && matchSearch;
        });
    }, [transactions, filterType, filterProject, searchQuery]);

    // Stats
    const stats = useMemo(() => {
        const pending = transactions.filter(t => t.status === "PENDING");
        const totalRevenue = pending.filter(t => t.type === "CREDIT").reduce((sum, t) => sum + t.amount, 0);
        const totalExpense = pending.filter(t => t.type === "DEBIT").reduce((sum, t) => sum + t.amount, 0);

        return {
            count: pending.length,
            revenue: totalRevenue,
            expense: totalExpense,
            net: totalRevenue - totalExpense
        };
    }, [transactions]);

    const toggleSelect = (id: string, e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        setSelected((prev) => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    };

    const selectAll = () => {
        if (selected.size === filteredTransactions.length) {
            setSelected(new Set());
        } else {
            setSelected(new Set(filteredTransactions.map((t) => t.id)));
        }
    };

    const handleRowClick = (tx: Transaction) => {
        setSelectedTransaction(tx);
        setShowDetailsModal(true);
    };

    const handleBatchAction = async (action: "APPROVE" | "PAY" | "REJECT", extraData = {}) => {
        if (selected.size === 0) return;
        setProcessing(true);

        try {
            const res = await fetch("/api/transactions/batch", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ids: Array.from(selected),
                    action,
                    ...extraData
                }),
            });

            const result = await res.json();

            if (result.success) {
                showToast(result.message, "success");
                await fetchData();
                setSelected(new Set());
                setShowPayModal(false);
                setShowRejectModal(false);
                setShowDetailsModal(false);
                setPayData({ transactionRef: "", receiptUrl: "" });
                setRejectionNotes("");
                router.refresh();
            } else {
                showToast(result.error || "Batch action failed", "error");
            }
        } catch (error) {
            console.error(error);
            showToast("An error occurred while processing", "error");
        } finally {
            setProcessing(false);
        }
    };

    const selectedExpenses = Array.from(selected).filter((id) => {
        const tx = transactions.find((t) => t.id === id);
        return tx?.type === "DEBIT";
    });

    const selectedRevenues = Array.from(selected).filter((id) => {
        const tx = transactions.find((t) => t.id === id);
        return tx?.type === "CREDIT";
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-foreground flex items-center gap-2 font-display">
                        <ClipboardCheck className="text-scube-primary" />
                        Admin Approvals
                    </h1>
                    <p className="text-muted-foreground text-sm mt-1">
                        Review, approve and process pending transactions
                    </p>
                </div>

                <div className="flex items-center bg-slate-100 dark:bg-white/5 rounded-lg p-1 border border-border">
                    <button
                        onClick={() => { setActiveTab("pending"); setSelected(new Set()); }}
                        className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${activeTab === "pending"
                            ? "bg-scube-primary text-white shadow-lg shadow-scube-primary/20"
                            : "text-muted-foreground hover:text-foreground"
                            }`}
                    >
                        Pending
                    </button>
                    <button
                        onClick={() => { setActiveTab("history"); setSelected(new Set()); }}
                        className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${activeTab === "history"
                            ? "bg-scube-primary text-white shadow-lg shadow-scube-primary/20"
                            : "text-muted-foreground hover:text-foreground"
                            }`}
                    >
                        History
                    </button>
                </div>
            </div>

            {/* Stats Cards (Only for Pending) */}
            {activeTab === "pending" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="card border-l-4 border-amber-500">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
                                <AlertCircle size={20} />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Pending Tasks</p>
                                <p className="text-xl font-black text-foreground">{stats.count}</p>
                            </div>
                        </div>
                    </div>
                    <div className="card border-l-4 border-scube-primary">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-scube-primary/10 text-scube-primary">
                                <TrendingUp size={20} />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Pending Revenue</p>
                                <p className="text-xl font-black text-scube-primary font-mono">{formatCurrency(stats.revenue)}</p>
                            </div>
                        </div>
                    </div>
                    <div className="card border-l-4 border-slate-400 dark:border-slate-600">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-slate-500/10 text-muted-foreground">
                                <TrendingDown size={20} />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Pending Expenses</p>
                                <p className="text-xl font-black text-foreground font-mono">{formatCurrency(stats.expense)}</p>
                            </div>
                        </div>
                    </div>
                    <div className="card border-l-4 border-scube-primary/50">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-scube-primary/5 text-scube-primary">
                                <DollarSign size={20} />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Net Pending</p>
                                <p className={`text-xl font-black font-mono ${stats.net >= 0 ? "text-scube-primary" : "text-red-500"}`}>
                                    {formatCurrency(stats.net)}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Actions & Filters */}
            <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    {/* Bulk Actions */}
                    {activeTab === "pending" && selected.size > 0 ? (
                        <div className="flex gap-2 animate-in fade-in slide-in-from-left-4">
                            {selectedExpenses.length > 0 && (
                                <button
                                    onClick={() => setShowPayModal(true)}
                                    disabled={processing}
                                    className="btn-primary flex items-center gap-2"
                                >
                                    <Upload size={18} />
                                    Pay & Upload ({selectedExpenses.length})
                                </button>
                            )}
                            <button
                                onClick={() => handleBatchAction("APPROVE")}
                                disabled={processing}
                                className="px-4 py-2 bg-scube-primary hover:bg-scube-primary/90 text-white rounded-lg flex items-center gap-2 transition-all hover:scale-105 active:scale-95 font-bold shadow-lg shadow-scube-primary/20"
                            >
                                {processing ? <Loader2 className="animate-spin" size={18} /> : <Check size={18} />}
                                Approve ({selected.size})
                            </button>
                            <button
                                onClick={() => setShowRejectModal(true)}
                                disabled={processing}
                                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center gap-2 transition-all hover:scale-105 active:scale-95 font-bold"
                            >
                                <X size={18} />
                                Reject
                            </button>
                            <button
                                onClick={() => setSelected(new Set())}
                                className="px-4 py-2 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-muted-foreground hover:text-foreground rounded-lg transition-colors border border-border"
                            >
                                Cancel
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Filter size={18} />
                            <span className="text-sm font-bold uppercase tracking-wider">Filters</span>
                        </div>
                    )}

                    {/* Filter Controls */}
                    <div className="flex flex-wrap items-center gap-3 ml-auto">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/50" size={16} />
                            <input
                                type="text"
                                placeholder="Search party or description..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="input-field pl-10 w-64 py-2"
                            />
                        </div>

                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="input-field py-2 bg-transparent appearance-none min-w-[120px]"
                        >
                            <option value="ALL">All Types</option>
                            <option value="CREDIT">Revenue</option>
                            <option value="DEBIT">Expense</option>
                        </select>

                        <select
                            value={filterProject}
                            onChange={(e) => setFilterProject(e.target.value)}
                            className="input-field py-2 bg-transparent appearance-none max-w-[200px]"
                        >
                            <option value="ALL">All Projects</option>
                            {projects.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="card overflow-hidden p-0">
                {loading ? (
                    <div className="text-center py-20">
                        <Loader2 className="animate-spin mx-auto text-scube-primary" size={48} />
                        <p className="text-muted-foreground mt-4 font-medium">Polishing the data for you...</p>
                    </div>
                ) : filteredTransactions.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 dark:bg-white/5 mb-4">
                            <Search className="text-muted-foreground/30" size={32} />
                        </div>
                        <p className="text-muted-foreground text-lg font-medium">No results found</p>
                        <p className="text-muted-foreground/60 text-sm mt-1">Try adjusting your filters or search query.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-border bg-slate-50/50 dark:bg-white/5">
                                    <th className="py-4 px-6 text-left">
                                        <input
                                            type="checkbox"
                                            checked={selected.size === filteredTransactions.length && filteredTransactions.length > 0}
                                            onChange={selectAll}
                                            className="w-4 h-4 rounded border-border bg-background text-scube-primary focus:ring-scube-primary cursor-pointer transition-colors"
                                        />
                                    </th>
                                    <th className="text-left py-4 px-6 text-muted-foreground font-bold text-xs uppercase tracking-wider">Type</th>
                                    <th className="text-left py-4 px-6 text-muted-foreground font-bold text-xs uppercase tracking-wider">Date</th>
                                    <th className="text-left py-4 px-6 text-muted-foreground font-bold text-xs uppercase tracking-wider">Project</th>
                                    <th className="text-left py-4 px-6 text-muted-foreground font-bold text-xs uppercase tracking-wider">Party</th>
                                    <th className="text-left py-4 px-6 text-muted-foreground font-bold text-xs uppercase tracking-wider">Description</th>
                                    <th className="text-right py-4 px-6 text-muted-foreground font-bold text-xs uppercase tracking-wider">Amount</th>
                                    {activeTab === "history" && (
                                        <>
                                            <th className="text-center py-4 px-6 text-muted-foreground font-bold text-xs uppercase tracking-wider">Status</th>
                                            <th className="text-center py-4 px-6 text-muted-foreground font-bold text-xs uppercase tracking-wider">Doc</th>
                                        </>
                                    )}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {filteredTransactions.map((tx) => (
                                    <tr
                                        key={tx.id}
                                        className={`hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors cursor-pointer group ${selected.has(tx.id) ? "bg-scube-primary/5" : ""
                                            }`}
                                        onClick={() => handleRowClick(tx)}
                                    >
                                        <td className="py-4 px-6" onClick={(e) => toggleSelect(tx.id, e)}>
                                            <input
                                                type="checkbox"
                                                checked={selected.has(tx.id)}
                                                onChange={(e) => { e.stopPropagation(); toggleSelect(tx.id); }}
                                                className="w-4 h-4 rounded border-border bg-background text-scube-primary focus:ring-scube-primary cursor-pointer transition-colors"
                                            />
                                        </td>
                                        <td className="py-4 px-6">
                                            <span
                                                className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest ${tx.type === "CREDIT"
                                                    ? "bg-scube-primary/10 text-scube-primary"
                                                    : "bg-slate-500/10 text-muted-foreground"
                                                    }`}
                                            >
                                                {tx.type === "CREDIT" ? "Revenue" : "Expense"}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-muted-foreground text-sm font-medium">
                                            {formatDate(tx.date)}
                                        </td>
                                        <td className="py-4 px-6 text-foreground text-sm font-semibold">
                                            {tx.project?.name || <span className="text-muted-foreground/30">N/A</span>}
                                        </td>
                                        <td className="py-4 px-6 text-muted-foreground text-sm">
                                            {tx.party?.name || "-"}
                                        </td>
                                        <td className="py-4 px-6 text-muted-foreground text-sm max-w-[200px] truncate italic">
                                            {tx.description || "-"}
                                        </td>
                                        <td
                                            className={`py-4 px-6 text-sm text-right font-black font-mono ${tx.type === "CREDIT" ? "text-scube-primary" : "text-foreground"
                                                }`}
                                        >
                                            {tx.type === "CREDIT" ? "+" : ""}
                                            {formatCurrency(tx.amount)}
                                        </td>
                                        {activeTab === "history" && (
                                            <>
                                                <td className="py-4 px-6 text-center">
                                                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${tx.status === "PAID" ? "bg-green-500/10 text-green-500" :
                                                        tx.status === "APPROVED" ? "bg-scube-primary/10 text-scube-primary" :
                                                            "bg-red-500/10 text-red-500"
                                                        }`}>
                                                        {tx.status}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-6 text-center" onClick={(e) => e.stopPropagation()}>
                                                    {tx.status === "PAID" && (
                                                        <DownloadPDFButton transactionId={tx.id} type="voucher" />
                                                    )}
                                                    {tx.status === "APPROVED" && tx.type === "CREDIT" && (
                                                        <DownloadPDFButton transactionId={tx.id} type="receipt" />
                                                    )}
                                                </td>
                                            </>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Scale Details Modal (New) */}
            {showDetailsModal && selectedTransaction && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
                    <div className="card w-full max-w-2xl bg-card border border-border shadow-2xl overflow-hidden rounded-2xl p-0">
                        {/* Modal Header */}
                        <div className={`p-6 flex items-center justify-between border-b border-border ${selectedTransaction.type === "CREDIT" ? "bg-scube-primary/5" : "bg-slate-50"}`}>
                            <div>
                                <h1 className="text-xl font-bold text-foreground flex items-center gap-2 font-display">
                                    <FileText className={selectedTransaction.type === "CREDIT" ? "text-scube-primary" : "text-muted-foreground"} />
                                    Transaction Details
                                </h1>
                                <p className="text-muted-foreground text-xs font-mono">{selectedTransaction.id}</p>
                            </div>
                            <button
                                onClick={() => setShowDetailsModal(false)}
                                className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-white/5 text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="p-8 space-y-8">
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-1">
                                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Type</p>
                                    <p className={`text-lg font-black uppercase tracking-wider ${selectedTransaction.type === "CREDIT" ? "text-scube-primary" : "text-foreground"}`}>
                                        {selectedTransaction.type === "CREDIT" ? "Revenue" : "Expense"}
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Status</p>
                                    <p className="text-lg font-black text-foreground uppercase tracking-wider">{selectedTransaction.status}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Date</p>
                                    <p className="text-lg font-bold text-foreground">{formatDate(selectedTransaction.date)}</p>
                                </div>
                                <div className="space-y-1 text-right">
                                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Amount</p>
                                    <p className={`text-3xl font-black font-mono ${selectedTransaction.type === "CREDIT" ? "text-scube-primary" : "text-foreground"}`}>
                                        {formatCurrency(selectedTransaction.amount)}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-6 pt-6 border-t border-border">
                                <div className="grid grid-cols-2 gap-8">
                                    <div className="space-y-1">
                                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Project</p>
                                        <p className="text-foreground font-semibold">{selectedTransaction.project?.name || "N/A"}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Category</p>
                                        <p className="text-foreground font-semibold">{selectedTransaction.category?.subCategoryName || "N/A"}</p>
                                    </div>
                                    <div className="col-span-2 space-y-1">
                                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Party</p>
                                        <p className="text-foreground font-semibold">{selectedTransaction.party?.name || "N/A"}</p>
                                    </div>
                                    <div className="col-span-2 space-y-1">
                                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Description</p>
                                        <p className="text-muted-foreground leading-relaxed italic">{selectedTransaction.description || "No description provided."}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-6 bg-slate-50 dark:bg-white/2 flex items-center justify-end gap-3 border-t border-border">
                            {selectedTransaction.status === "PENDING" && (
                                <>
                                    <button
                                        onClick={() => { setSelected(new Set([selectedTransaction.id])); setShowRejectModal(true); }}
                                        className="px-6 py-2.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 font-bold transition-all"
                                    >
                                        Reject
                                    </button>
                                    <button
                                        onClick={() => {
                                            setSelected(new Set([selectedTransaction.id]));
                                            if (selectedTransaction.type === "DEBIT") {
                                                setShowPayModal(true);
                                            } else {
                                                handleBatchAction("APPROVE");
                                            }
                                        }}
                                        className="px-6 py-2.5 rounded-lg bg-scube-primary hover:bg-scube-primary/90 text-white font-bold transition-all shadow-lg shadow-scube-primary/20"
                                    >
                                        {selectedTransaction.type === "DEBIT" ? "Approve & Pay" : "Approve Revenue"}
                                    </button>
                                </>
                            )}
                            {selectedTransaction.status !== "PENDING" && (
                                <div className="flex gap-2">
                                    {(selectedTransaction.status === "PAID" || (selectedTransaction.status === "APPROVED" && selectedTransaction.type === "CREDIT")) && (
                                        <DownloadPDFButton
                                            transactionId={selectedTransaction.id}
                                            type={selectedTransaction.type === "DEBIT" ? "voucher" : "receipt"}
                                            label={`Download ${selectedTransaction.type === "DEBIT" ? "Voucher" : "Receipt"}`}
                                        />
                                    )}
                                    <button
                                        onClick={() => setShowDetailsModal(false)}
                                        className="px-6 py-2 rounded-lg bg-slate-200 dark:bg-white/5 hover:bg-slate-300 dark:hover:bg-white/10 text-muted-foreground font-bold transition-colors"
                                    >
                                        Close
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Pay Modal */}
            {showPayModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
                    <div className="card w-full max-w-md bg-card border border-border shadow-2xl overflow-hidden p-0 rounded-2xl">
                        <div className="p-6 flex items-center justify-between border-b border-border bg-scube-primary/5">
                            <h2 className="text-xl font-bold text-foreground flex items-center gap-2 font-display">
                                <Upload className="text-scube-primary" size={20} />
                                Payment Details
                            </h2>
                            <button onClick={() => setShowPayModal(false)} className="text-muted-foreground hover:text-foreground">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6">
                            <div className="bg-scube-primary/10 p-4 rounded-lg mb-6 border border-scube-primary/20">
                                <p className="text-sm text-muted-foreground font-medium">
                                    You are about to mark <span className="text-foreground font-black">{selectedExpenses.length}</span> expenses as <span className="text-scube-primary font-black">PAID</span>.
                                </p>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-muted-foreground text-xs font-bold uppercase tracking-wider mb-2">
                                        Transaction ID / Reference
                                    </label>
                                    <input
                                        type="text"
                                        value={payData.transactionRef}
                                        onChange={(e) =>
                                            setPayData({ ...payData, transactionRef: e.target.value })
                                        }
                                        placeholder="e.g. BKTR-29384"
                                        className="input-field w-full py-3"
                                    />
                                    <p className="text-[10px] text-muted-foreground/60 mt-2 font-medium italic">Required to generate voucher tracking</p>
                                </div>

                                <div>
                                    <label className="block text-muted-foreground text-xs font-bold uppercase tracking-wider mb-2">
                                        Receipt Link / Note (Optional)
                                    </label>
                                    <input
                                        type="text"
                                        value={payData.receiptUrl}
                                        onChange={(e) =>
                                            setPayData({ ...payData, receiptUrl: e.target.value })
                                        }
                                        placeholder="Google Drive link or payment note"
                                        className="input-field w-full py-3"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 mt-8">
                                <button
                                    onClick={() => setShowPayModal(false)}
                                    className="flex-1 px-4 py-3 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-slate-50 dark:hover:bg-white/5 transition-colors font-bold"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => handleBatchAction("PAY", payData)}
                                    disabled={processing || !payData.transactionRef}
                                    className="flex-1 btn-primary flex items-center justify-center gap-2 font-black disabled:opacity-50 shadow-lg shadow-scube-primary/20"
                                >
                                    {processing ? (
                                        <Loader2 className="animate-spin" size={18} />
                                    ) : (
                                        "Confirm & Process"
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Reject Modal */}
            {showRejectModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
                    <div className="card w-full max-w-md bg-card border border-red-500/20 shadow-2xl overflow-hidden p-0 rounded-2xl">
                        <div className="p-6 flex items-center justify-between border-b border-border bg-red-50">
                            <h2 className="text-xl font-bold text-foreground flex items-center gap-2 font-display">
                                <XCircleIcon className="text-red-500" size={20} />
                                Reject Transactions
                            </h2>
                            <button onClick={() => setShowRejectModal(false)} className="text-muted-foreground hover:text-foreground">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6">
                            <div className="bg-red-500/10 p-4 rounded-lg mb-6 border border-red-500/20">
                                <p className="text-sm text-muted-foreground font-medium">
                                    This will reject <span className="text-foreground font-black">{selected.size}</span> selected transactions.
                                </p>
                            </div>

                            <div>
                                <label className="block text-muted-foreground text-xs font-bold uppercase tracking-wider mb-2">
                                    Reason for Rejection
                                </label>
                                <textarea
                                    value={rejectionNotes}
                                    onChange={(e) => setRejectionNotes(e.target.value)}
                                    placeholder="Enter reason for rejection here..."
                                    rows={4}
                                    className="input-field w-full py-3 resize-none"
                                />
                            </div>

                            <div className="flex gap-3 mt-8">
                                <button
                                    onClick={() => setShowRejectModal(false)}
                                    className="flex-1 px-4 py-3 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-slate-50 dark:hover:bg-white/5 transition-colors font-bold"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => handleBatchAction("REJECT", { rejectionNotes })}
                                    disabled={processing || !rejectionNotes}
                                    className="flex-1 bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center justify-center gap-2 font-black disabled:opacity-50 transition-colors shadow-lg shadow-red-500/20"
                                >
                                    {processing ? (
                                        <Loader2 className="animate-spin" size={18} />
                                    ) : (
                                        "Confirm Reject"
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

function XCircleIcon({ size, className }: { size: number, className: string }) {
    return <AlertCircle size={size} className={className} />;
}

