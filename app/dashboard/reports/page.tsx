"use client";

import { useState, useEffect, useMemo } from "react";
import { formatCurrency, formatDate } from "@/lib/utils";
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
} from "lucide-react";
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
    transactions: any[];
    projects: any[];
}

const COLORS = ["#E69D00", "#4D4D4D", "#71717A", "#A1A1AA", "#D4D4D8", "#E4E4E7"];

export default function ReportsPage() {
    const [data, setData] = useState<ReportData | null>(null);
    const [loading, setLoading] = useState(true);
    const [projects, setProjects] = useState<any[]>([]);

    // Filters
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [selectedProject, setSelectedProject] = useState("ALL");

    useEffect(() => {
        // Set default date range (last 6 months)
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
    }, [startDate, endDate, selectedProject]);

    const fetchReportData = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                startDate,
                endDate,
                projectId: selectedProject,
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

        const csvHeader = "Date,Type,Project,Category,Party,Description,Amount,Status\n";
        const csvRows = data.transactions.map(t => {
            return [
                formatDate(t.date),
                t.type === "CREDIT" ? "Revenue" : "Expense",
                t.project?.name || "N/A",
                t.category?.subCategoryName || "N/A",
                t.party?.name || "N/A",
                `"${t.description || ""}"`,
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
                    <div className="p-3 bg-scube-primary/10 rounded-2xl text-scube-primary">
                        <BarChart3 size={32} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-foreground font-display">Financial Analytics</h1>
                        <p className="text-muted-foreground font-medium mt-1">Strategic insights and fiscal performance metrics</p>
                    </div>
                </div>

                <button
                    onClick={exportToCSV}
                    className="btn-primary flex items-center gap-3 h-14 px-8 font-black uppercase tracking-widest text-xs"
                >
                    <Download size={18} />
                    Export Ledger
                </button>
            </div>

            {/* Filters */}
            <div className="card bg-white/[0.03] border-white/5 p-8">
                <div className="flex items-center gap-3 mb-8">
                    <div className="p-2 bg-scube-primary/10 rounded-lg text-scube-primary">
                        <Filter size={18} />
                    </div>
                    <h2 className="text-lg font-bold font-display uppercase tracking-wider">Analysis Scope</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="space-y-3">
                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                            <Calendar size={12} className="text-scube-primary" />
                            Commencement
                        </label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="input-field w-full h-12 px-4 shadow-none appearance-none"
                        />
                    </div>

                    <div className="space-y-3">
                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                            <Calendar size={12} className="text-scube-primary" />
                            Termination
                        </label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="input-field w-full h-12 px-4 shadow-none appearance-none"
                        />
                    </div>

                    <div className="space-y-3">
                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                            <Search size={12} className="text-scube-primary" />
                            Project Portfolio
                        </label>
                        <div className="relative">
                            <select
                                value={selectedProject}
                                onChange={(e) => setSelectedProject(e.target.value)}
                                className="input-field w-full h-12 px-4 appearance-none cursor-pointer"
                            >
                                <option value="ALL">All Consolidated Projects</option>
                                {projects.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" size={16} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: "Gross Revenue", value: data.summary.totalRevenue, icon: TrendingUp, color: "text-emerald-500", bgColor: "bg-emerald-500/10" },
                    { label: "Total Outflow", value: data.summary.totalExpense, icon: TrendingDown, color: "text-rose-500", bgColor: "bg-rose-500/10" },
                    { label: "Net Performance", value: data.summary.netProfit, icon: DollarSign, color: "text-scube-primary", bgColor: "bg-scube-primary/10" },
                    { label: "Ledger Volume", value: data.summary.transactionCount, icon: FileText, color: "text-blue-500", bgColor: "bg-blue-500/10", isCount: true },
                ].map((stat, idx) => (
                    <div key={idx} className="card group hover:border-scube-primary/30 transition-all cursor-default">
                        <div className="flex items-start justify-between">
                            <div className="space-y-3">
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{stat.label}</p>
                                <p className={`text-2xl font-black font-mono transition-colors ${stat.isCount ? "text-foreground" : (stat.value >= 0 ? stat.color : "text-rose-500")}`}>
                                    {stat.isCount ? stat.value : formatCurrency(stat.value)}
                                </p>
                            </div>
                            <div className={`p-3 rounded-xl ${stat.bgColor} ${stat.color} group-hover:scale-110 transition-transform`}>
                                <stat.icon size={20} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Monthly Trend */}
                <div className="lg:col-span-2 card p-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
                        <h3 className="text-lg font-bold font-display uppercase tracking-wider flex items-center gap-3">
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
                    <div className="h-[400px] w-full">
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
                                    cursor={{ fill: "rgba(255,255,255,0.02)" }}
                                    contentStyle={{
                                        backgroundColor: "#121212",
                                        border: "1px solid rgba(255,255,255,0.05)",
                                        borderRadius: "16px",
                                        boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)",
                                    }}
                                    itemStyle={{ fontSize: "11px", fontWeight: "bold", textTransform: "uppercase" }}
                                    labelStyle={{ fontWeight: "black", marginBottom: "8px", color: "#E69D00", fontSize: "12px" }}
                                />
                                <Bar dataKey="Revenue" fill="#E69D00" radius={[4, 4, 0, 0]} barSize={20} />
                                <Bar dataKey="Expense" fill="#4D4D4D" radius={[4, 4, 0, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Category Allocation */}
                <div className="card p-8">
                    <h3 className="text-lg font-bold font-display uppercase tracking-wider flex items-center gap-3 mb-10">
                        <PieChartIcon className="text-scube-primary" size={20} />
                        Allocation
                    </h3>
                    <div className="h-[400px] w-full relative">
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
                                        backgroundColor: "#121212",
                                        border: "1px solid rgba(255,255,255,0.05)",
                                        borderRadius: "12px",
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

            {/* Project Performance Table */}
            <div className="card border-none shadow-2xl overflow-hidden bg-white/[0.03] p-0">
                <div className="p-8 border-b border-white/5 flex items-center justify-between">
                    <h3 className="text-lg font-bold font-display uppercase tracking-wider flex items-center gap-3">
                        <ArrowUpRight className="text-scube-primary" size={20} />
                        Portfolio Performance
                    </h3>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-white/[0.02]">
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest italic">Asset Name</th>
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest italic text-right">Aggregate Inflow</th>
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest italic text-right">Operating Outflow</th>
                                <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest italic text-right">Net Yield</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {data.projectBreakdown?.map((project: any, idx: number) => {
                                const profit = project.revenue - project.expense;
                                return (
                                    <tr key={idx} className="hover:bg-white/[0.03] transition-colors group">
                                        <td className="px-8 py-6">
                                            <span className="text-sm font-bold text-foreground group-hover:text-scube-primary transition-colors cursor-default">
                                                {project.project || "Unallocated Equity"}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <span className="text-sm font-black font-mono text-scube-primary tracking-tight">
                                                {formatCurrency(project.revenue || 0)}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <span className="text-sm font-black font-mono text-muted-foreground tracking-tight">
                                                {formatCurrency(project.expense || 0)}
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
        </div>
    );
}
