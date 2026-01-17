"use client";

import { useState, useEffect, useMemo } from "react";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import {
    BarChart3,
    TrendingUp,
    TrendingDown,
    DollarSign,
    Download,
    Calendar,
    Filter,
    Loader2,
    FileText,
    PieChart as PieChartIcon,
    ChevronDown,
    Search,
    ArrowUpRight,
    Edit3,
    Building2,
    Landmark,
    Users,
    Compass,
} from "lucide-react";
import CustomSelect from "@/components/CustomSelect";
import CustomDatePicker from "@/components/CustomDatePicker";
import {
    BarChart,
    Bar,
    PieChart as RePieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

interface ReportData {
    summary: {
        totalRevenue: number;
        totalExpense: number;
        netProfit: number;
        approvedRevenue: number;
        paidExpense: number;
        pendingCount: number;
        transactionCount: number;
    };
    monthly: any[];
    categoryBreakdown: any[];
    projectBreakdown: any[];
    bankBreakdown: any[];
    transactions: any[];
    projects: any[];
    banks: any[];
    parties: any[];
}

const COLORS = ["#E69D00", "#4D4D4D", "#71717A", "#A1A1AA", "#D4D4D8", "#E4E4E7"];

export default function ReportsPage() {
    const [data, setData] = useState<ReportData | null>(null);
    const [loading, setLoading] = useState(true);
    const [projects, setProjects] = useState<any[]>([]);
    const [isEditing, setIsEditing] = useState(false);
    const [remarks, setRemarks] = useState<Record<string, string>>({});

    // Filters
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [selectedProject, setSelectedProject] = useState("ALL");
    const [selectedBank, setSelectedBank] = useState("ALL");
    const [selectedParty, setSelectedParty] = useState("ALL");
    const [reportType, setReportType] = useState<"DATE" | "PROJECT" | "BANK" | "CLIENT" | "CUSTOM">("DATE");

    useEffect(() => {
        const end = new Date();
        const start = new Date();
        start.setMonth(start.getMonth() - 6);

        setStartDate(start.toISOString().split("T")[0]);
        setEndDate(end.toISOString().split("T")[0]);
    }, []);

    useEffect(() => {
        if (startDate && endDate) {
            fetchReportData();
        }
    }, [startDate, endDate, selectedProject, selectedBank, selectedParty]);

    const fetchReportData = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                startDate,
                endDate,
                projectId: selectedProject,
                bankId: selectedBank,
                partyId: selectedParty,
            });

            const res = await fetch(`/api/reports?${params}`);
            const result = await res.json();

            if (result.success) {
                setData(result.data);
                setProjects(result.data.projects || []);
            }
        } catch (error) {
            console.error("Failed to fetch reports:", error);
        } finally {
            setLoading(false);
        }
    };

    const exportToCSV = () => {
        if (!data || !data.transactions) return;

        const csvHeader = "Date,Type,Project,Category,Party,Description,Remarks,Amount,Status\n";
        const csvRows = data.transactions.map(t => {
            return [
                formatDate(t.date),
                t.type === "CREDIT" ? "Revenue" : "Expense",
                t.project?.name || "N/A",
                t.category?.subCategoryName || "N/A",
                t.party?.name || "N/A",
                `"${t.description || ""}"`,
                `"${remarks[t.id] || ""}"`,
                t.amount,
                t.status
            ].join(",");
        });

        const csv = csvHeader + csvRows.join("\n");
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `report-${startDate}-to-${endDate}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const monthlyChartData = useMemo(() => {
        if (!data?.monthly) return [];
        return [...data.monthly].reverse().map((m: any) => ({
            month: m.month,
            Revenue: m.revenue || 0,
            Expense: m.expense || 0,
        }));
    }, [data]);

    const categoryChartData = useMemo(() => {
        if (!data?.categoryBreakdown) return [];
        const top10 = data.categoryBreakdown.slice(0, 10);
        return top10.map((c: any) => ({
            name: c.category || "Uncategorized",
            value: c.total,
        }));
    }, [data]);

    if (loading || !data) {
        return (
            <div className="flex items-center justify-center min-h-[600px]">
                <div className="text-center space-y-4">
                    <Loader2 className="animate-spin mx-auto text-scube-primary" size={48} />
                    <p className="text-muted-foreground font-black uppercase tracking-widest text-[10px]">Assembling Intelligence...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <div className="p-2.5 md:p-3 bg-scube-primary/10 rounded-xl md:2xl text-scube-primary">
                        <BarChart3 size={24} className="md:w-8 md:h-8" />
                    </div>
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display">Financial Analytics</h1>
                        <p className="text-xs md:text-muted-foreground font-medium mt-1">Strategic insights and performance metrics</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsEditing(!isEditing)}
                        className={cn(
                            "flex items-center justify-center gap-2 h-12 md:h-14 px-6 md:px-8 font-black uppercase tracking-widest text-[10px] md:text-xs rounded-2xl border transition-all",
                            isEditing
                                ? "bg-scube-primary/20 border-scube-primary text-scube-primary"
                                : "bg-white/[0.03] border-white/10 text-muted-foreground hover:bg-white/5"
                        )}
                    >
                        <Edit3 size={18} />
                        {isEditing ? "Finalize" : "Edit Mode"}
                    </button>
                    <button
                        onClick={exportToCSV}
                        className="btn-primary flex items-center justify-center gap-3 h-12 md:h-14 px-6 md:px-8 font-black uppercase tracking-widest text-[10px] md:text-xs w-full md:w-auto"
                    >
                        <Download size={18} />
                        Export Ledger
                    </button>
                </div>
            </div>

            {/* Report Type Presets */}
            <div className="flex flex-wrap gap-4 overflow-x-auto pb-2 custom-scrollbar">
                {[
                    { id: "DATE", label: "Date-wise", icon: Calendar },
                    { id: "PROJECT", label: "Project-wise", icon: Building2 },
                    { id: "BANK", label: "Bank-wise", icon: Landmark },
                    { id: "CLIENT", label: "Client-wise", icon: Users },
                    { id: "CUSTOM", label: "Custom Scope", icon: Compass },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => {
                            setReportType(tab.id as any);
                            if (tab.id !== "CUSTOM") {
                                setSelectedProject("ALL");
                                setSelectedBank("ALL");
                                setSelectedParty("ALL");
                            }
                        }}
                        className={cn(
                            "flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all",
                            reportType === tab.id
                                ? "bg-scube-primary text-white shadow-lg shadow-scube-primary/20"
                                : "bg-white/[0.03] text-muted-foreground hover:bg-white/5"
                        )}
                    >
                        <tab.icon size={14} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Filters */}
            <div className="card-minimal bg-secondary/30 dark:bg-white/[0.03] border border-border/40 dark:border-white/5 p-6 md:p-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
                    <CustomDatePicker
                        label="Commencement"
                        value={startDate}
                        onChange={(val: string) => setStartDate(val)}
                        required
                    />

                    <CustomDatePicker
                        label="Termination"
                        value={endDate}
                        onChange={(val: string) => setEndDate(val)}
                        required
                    />

                    {(reportType === "PROJECT" || reportType === "CUSTOM") && (
                        <CustomSelect
                            label="Project Portfolio"
                            options={[
                                { id: "ALL", name: "All Projects" },
                                ...(data.projects || []).map(p => ({ id: p.id, name: p.name }))
                            ]}
                            value={selectedProject}
                            onChange={(val: string) => setSelectedProject(val)}
                        />
                    )}

                    {(reportType === "BANK" || reportType === "CUSTOM") && (
                        <CustomSelect
                            label="Bank Repository"
                            options={[
                                { id: "ALL", name: "All Banks" },
                                ...(data.banks || []).map(b => ({ id: b.id, name: `${b.bankName} (${b.accountNumber})` }))
                            ]}
                            value={selectedBank}
                            onChange={(val: string) => setSelectedBank(val)}
                        />
                    )}

                    {(reportType === "CLIENT" || reportType === "CUSTOM") && (
                        <CustomSelect
                            label="Client Identification"
                            options={[
                                { id: "ALL", name: "All Clients" },
                                ...(data.parties || []).map(p => ({ id: p.id, name: p.name }))
                            ]}
                            value={selectedParty}
                            onChange={(val: string) => setSelectedParty(val)}
                        />
                    )}
                </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {[
                    { label: "Gross Revenue", value: data.summary.totalRevenue, icon: TrendingUp, color: "text-emerald-500", bgColor: "bg-emerald-500/10" },
                    { label: "Total Outflow", value: data.summary.totalExpense, icon: TrendingDown, color: "text-rose-500", bgColor: "bg-rose-500/10" },
                    { label: "Net Performance", value: data.summary.netProfit, icon: DollarSign, color: "text-scube-primary", bgColor: "bg-scube-primary/10" },
                    { label: "Ledger Volume", value: data.summary.transactionCount, icon: FileText, color: "text-blue-500", bgColor: "bg-blue-500/10", isCount: true },
                ].map((stat, idx) => (
                    <div key={idx} className="card group hover:border-scube-primary/30 transition-all cursor-default p-5 md:p-6">
                        <div className="flex items-start justify-between">
                            <div className="space-y-2 md:space-y-3">
                                <p className="text-[9px] md:text-[10px] font-black text-muted-foreground uppercase tracking-widest">{stat.label}</p>
                                <p className={`text-xl md:text-2xl font-black font-mono transition-colors ${stat.isCount ? "text-foreground" : (stat.value >= 0 ? stat.color : "text-rose-500")}`}>
                                    {stat.isCount ? stat.value : formatCurrency(stat.value)}
                                </p>
                            </div>
                            <div className={`p-2.5 md:p-3 rounded-xl ${stat.bgColor} ${stat.color} group-hover:scale-110 transition-transform`}>
                                <stat.icon size={18} className="md:w-5 md:h-5" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Monthly Trend */}
                <div className="lg:col-span-2 card bg-white dark:bg-[#0A0A0A] p-6 md:p-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
                        <h3 className="text-lg font-bold font-display uppercase tracking-wider flex items-center gap-3 text-foreground">
                            <BarChart3 className="text-scube-primary" size={20} />
                            Fiscal Dynamics
                        </h3>
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-2">
                                <div className="h-2 w-2 rounded-full bg-scube-primary" />
                                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Revenue</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="h-2 w-2 rounded-full bg-scube-secondary" />
                                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Outflow</span>
                            </div>
                        </div>
                    </div>
                    <div className="h-[300px] md:h-[400px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={monthlyChartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff03" vertical={false} />
                                <XAxis
                                    dataKey="month"
                                    stroke="#888888"
                                    fontSize={10}
                                    tickLine={false}
                                    axisLine={false}
                                    tick={{ fill: "#888888", fontWeight: 600 }}
                                />
                                <YAxis
                                    stroke="#888888"
                                    fontSize={10}
                                    tickLine={false}
                                    axisLine={false}
                                    tick={{ fill: "#888888", fontWeight: 600 }}
                                    tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`}
                                />
                                <Tooltip
                                    cursor={{ fill: "currentColor", opacity: 0.02 }}
                                    contentStyle={{
                                        backgroundColor: "var(--card)",
                                        border: "1px solid var(--border)",
                                        borderRadius: "16px",
                                        boxShadow: "0 25px 50px -12px rgba(0,0,0,0.1)",
                                    }}
                                    itemStyle={{ fontSize: "11px", fontWeight: "bold", textTransform: "uppercase" }}
                                    labelStyle={{ fontWeight: "black", marginBottom: "8px", color: "var(--scube-primary)", fontSize: "12px" }}
                                />
                                <Bar dataKey="Revenue" fill="#E69D00" radius={[4, 4, 0, 0]} barSize={20} />
                                <Bar dataKey="Expense" fill="#4D4D4D" radius={[4, 4, 0, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Category Allocation */}
                <div className="card bg-white dark:bg-[#0A0A0A] p-6 md:p-8">
                    <h3 className="text-lg font-bold font-display uppercase tracking-wider flex items-center gap-3 mb-10 text-foreground">
                        <PieChartIcon className="text-scube-primary" size={20} />
                        Allocation
                    </h3>
                    <div className="h-[300px] md:h-[400px] w-full relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <RePieChart>
                                <Pie
                                    data={categoryChartData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={70}
                                    outerRadius={100}
                                    paddingAngle={8}
                                    dataKey="value"
                                >
                                    {categoryChartData.map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={COLORS[index % COLORS.length]}
                                            stroke="transparent"
                                            className="hover:opacity-80 transition-opacity cursor-pointer outline-none"
                                        />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: "var(--card)",
                                        border: "1px solid var(--border)",
                                        borderRadius: "12px",
                                        boxShadow: "0 10px 30px -10px rgba(0,0,0,0.1)",
                                    }}
                                    formatter={(value: any) => [formatCurrency(value), "Total"]}
                                />
                            </RePieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Composite</p>
                            <p className="text-lg font-black text-scube-primary uppercase tracking-tighter">Yield</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Operational Analytics Table */}
            <div className="card border-border/40 dark:border-white/5 shadow-2xl overflow-hidden bg-white dark:bg-[#0A0A0A] p-0">
                <div className="p-6 md:p-8 border-b border-border dark:border-white/5 flex items-center justify-between">
                    <h3 className="text-lg font-bold font-display uppercase tracking-wider flex items-center gap-3 text-foreground">
                        <ArrowUpRight className="text-scube-primary" size={20} />
                        {reportType === "BANK" ? "Liquidity Analysis" : reportType === "CLIENT" ? "Client Ledger" : "Portfolio Performance"}
                    </h3>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-secondary/30 dark:bg-white/[0.02]">
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest italic">
                                    {reportType === "BANK" ? "Institution / Account" : reportType === "CLIENT" ? "Client / Party" : "Asset Identity"}
                                </th>
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest italic text-right">Aggregate Inflow</th>
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest italic text-right">Total Outflow</th>
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest italic text-right">Net Performance</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border dark:divide-white/5">
                            {(reportType === "BANK" ? data.bankBreakdown : data.projectBreakdown)?.map((item: any, idx: number) => {
                                const label = reportType === "BANK" ? item.bank : item.project;
                                const inflow = item.revenue ?? 0;
                                const outflow = item.expense ?? 0;
                                const profit = inflow - outflow;

                                return (
                                    <tr key={idx} className="hover:bg-secondary/20 dark:hover:bg-white/[0.03] transition-colors group">
                                        <td className="px-8 py-6">
                                            <span className="text-sm font-bold text-foreground group-hover:text-scube-primary transition-colors cursor-default">
                                                {label || "Unallocated Entry"}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <span className="text-sm font-black font-mono text-scube-primary tracking-tight">
                                                {formatCurrency(inflow)}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <span className="text-sm font-black font-mono text-muted-foreground tracking-tight">
                                                {formatCurrency(outflow)}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <span className={`text-sm font-black font-mono tracking-tight ${profit >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                                                {formatCurrency(profit)}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Detailed Transaction Ledger */}
            <div className="card border-border/40 dark:border-white/5 shadow-2xl overflow-hidden bg-white dark:bg-[#0A0A0A] p-0">
                <div className="p-6 md:p-8 border-b border-border dark:border-white/5 flex items-center justify-between">
                    <h3 className="text-lg font-bold font-display uppercase tracking-wider flex items-center gap-3 text-foreground">
                        <FileText className="text-scube-primary" size={20} />
                        Detailed Fiscal Ledger
                    </h3>
                    <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest italic">
                        {data.transactions.length} Records Identified
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-secondary/30 dark:bg-white/[0.02]">
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest italic">Date</th>
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest italic">Identity / Entity</th>
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest italic">Category / Class</th>
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest italic">Remarks / Notes</th>
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest italic text-right">Magnitude</th>
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest italic text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border dark:divide-white/5">
                            {data.transactions.map((t: any) => (
                                <tr key={t.id} className="hover:bg-secondary/20 dark:hover:bg-white/[0.03] transition-colors group">
                                    <td className="px-8 py-6">
                                        <div className="flex flex-col">
                                            <span className="text-xs font-bold text-foreground">{formatDate(t.date)}</span>
                                            <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{t.type === 'CREDIT' ? 'Inflow' : 'Outflow'}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-bold text-foreground group-hover:text-scube-primary transition-colors cursor-default">
                                                {t.project?.name || "Global Scope"}
                                            </span>
                                            <span className="text-[10px] font-medium text-muted-foreground italic">
                                                {t.party?.name || "Unidentified Party"}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className="text-xs font-bold text-foreground/80">
                                            {t.category?.subCategoryName || "General Administrative"}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6 min-w-[300px]">
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                value={remarks[t.id] || ""}
                                                onChange={(e) => setRemarks({ ...remarks, [t.id]: e.target.value })}
                                                placeholder="Enter notation..."
                                                className="w-full bg-secondary/50 border border-border/50 rounded-lg px-4 py-2 text-xs focus:ring-1 focus:ring-scube-primary outline-none transition-all font-medium italic"
                                            />
                                        ) : (
                                            <span className="text-xs text-muted-foreground/60 italic">
                                                {remarks[t.id] || t.description || "No specific notation provided"}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <span className={`text-sm font-black font-mono tracking-tight ${t.type === 'CREDIT' ? "text-scube-primary" : "text-foreground"}`}>
                                            {formatCurrency(t.amount)}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <span className={cn(
                                            "inline-flex px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border",
                                            t.status === "APPROVED" || t.status === "PAID"
                                                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                                                : t.status === "PENDING"
                                                    ? "bg-amber-500/10 border-amber-500/20 text-amber-500"
                                                    : "bg-rose-500/10 border-rose-500/20 text-rose-500"
                                        )}>
                                            {t.status}
                                        </span>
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
