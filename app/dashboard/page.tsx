import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import {
    DollarSign,
    TrendingUp,
    TrendingDown,
    Building2,
    FileText,
    Clock,
    ArrowUpRight,
    ArrowDownRight,
    Wallet,
    ClipboardList,
    LayoutDashboard,
} from "lucide-react";

export default async function DashboardPage() {
    const session = await getSession();

    // Fetch stats
    let stats = {
        totalIncome: 0,
        totalExpense: 0,
        projectCount: 0,
        pendingRequests: 0,
    };

    try {
        const [incomeResult, expenseResult, projectCount, pendingCount] = await Promise.all([
            prisma.transaction.aggregate({
                where: { type: "CREDIT" },
                _sum: { amount: true },
            }),
            prisma.transaction.aggregate({
                where: { type: "DEBIT" },
                _sum: { amount: true },
            }),
            prisma.project.count(),
            prisma.transaction.count({ where: { status: "PENDING" } }),
        ]);

        stats = {
            totalIncome: incomeResult._sum.amount || 0,
            totalExpense: expenseResult._sum.amount || 0,
            projectCount,
            pendingRequests: pendingCount,
        };
    } catch {
        // Fallback
    }

    const statCards = [
        {
            title: "Aggregate Revenue",
            value: formatCurrency(stats.totalIncome),
            icon: TrendingUp,
            trend: "+12.5%",
            color: "text-emerald-500",
            bgColor: "bg-emerald-500/10",
        },
        {
            title: "Operating Expenses",
            value: formatCurrency(stats.totalExpense),
            icon: TrendingDown,
            trend: "-2.4%",
            color: "text-rose-500",
            bgColor: "bg-rose-500/10",
        },
        {
            title: "Net Liquidity",
            value: formatCurrency(stats.totalIncome - stats.totalExpense),
            icon: Wallet,
            trend: "Stable",
            color: "text-scube-primary",
            bgColor: "bg-scube-primary/10",
        },
        {
            title: "Active Portfolio",
            value: stats.projectCount.toString(),
            icon: Building2,
            trend: "Ongoing",
            color: "text-blue-500",
            bgColor: "bg-blue-500/10",
        },
    ];

    return (
        <div className="space-y-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-scube-primary/10 rounded-2xl text-scube-primary">
                        <LayoutDashboard size={32} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-foreground font-display">Command Center</h1>
                        <p className="text-muted-foreground font-medium mt-1">
                            Welcome back, <span className="text-scube-primary font-bold">{session?.name?.split(" ")[0]}</span>. System status: Operational.
                        </p>
                    </div>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, idx) => (
                    <div key={idx} className="card group hover:border-scube-primary/30 transition-all duration-500 hover:shadow-2xl hover:shadow-scube-primary/5 cursor-default relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity">
                            <stat.icon size={80} />
                        </div>
                        <div className="relative z-10 flex flex-col gap-4">
                            <div className="flex items-center justify-between">
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{stat.title}</p>
                                <div className={`p-2.5 rounded-xl ${stat.bgColor}`}>
                                    <stat.icon className={stat.color} size={18} />
                                </div>
                            </div>
                            <div>
                                <h3 className="text-2xl font-black text-foreground font-mono">{stat.value}</h3>
                                <div className="flex items-center gap-1.5 mt-2">
                                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${stat.bgColor} ${stat.color}`}>
                                        {stat.trend}
                                    </span>
                                    <span className="text-[10px] text-muted-foreground font-medium">vs last month</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Content Ridge */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Pending Tasks */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold font-display flex items-center gap-2">
                            <Clock className="text-scube-primary" size={24} />
                            Action Items
                        </h2>
                        {stats.pendingRequests > 0 && (
                            <span className="px-3 py-1 bg-amber-500/10 text-amber-500 text-[10px] font-black uppercase tracking-widest rounded-full border border-amber-500/20">
                                {stats.pendingRequests} Critical
                            </span>
                        )}
                    </div>

                    <div className="card bg-white/5 backdrop-blur-xl border-white/5 p-8 min-h-[300px] flex flex-col items-center justify-center text-center">
                        {stats.pendingRequests === 0 ? (
                            <div className="space-y-4">
                                <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto ring-1 ring-emerald-500/20">
                                    <ClipboardCheck className="text-emerald-500" size={32} />
                                </div>
                                <div>
                                    <p className="text-lg font-bold">Clear Protocol</p>
                                    <p className="text-muted-foreground text-sm max-w-xs mx-auto">All administrative requests have been processed. Systems are current.</p>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-6 w-full">
                                <div className="w-20 h-20 bg-scube-primary/10 rounded-full flex items-center justify-center mx-auto ring-1 ring-scube-primary/20 animate-pulse">
                                    <FileText className="text-scube-primary" size={32} />
                                </div>
                                <div className="space-y-2">
                                    <p className="text-lg font-bold">Pending Auth Required</p>
                                    <p className="text-muted-foreground text-sm">You have <span className="text-foreground font-bold">{stats.pendingRequests} transactions</span> awaiting validation.</p>
                                </div>
                                <a
                                    href={["SUPER_ADMIN", "DIRECTOR", "ADMIN"].includes(session?.role || "") ? "/dashboard/pending" : "/dashboard/requisitions?status=pending"}
                                    className="btn-primary w-full max-w-sm mx-auto flex items-center justify-center gap-3 h-14 font-black uppercase tracking-widest text-xs"
                                >
                                    Access Review Portal
                                    <ArrowUpRight size={18} />
                                </a>
                            </div>
                        )}
                    </div>
                </div>

                {/* Tactical Actions */}
                <div className="space-y-6">
                    <h2 className="text-xl font-bold font-display flex items-center gap-2">
                        <TrendingUp className="text-scube-primary" size={24} />
                        Quick Ops
                    </h2>
                    <div className="grid grid-cols-1 gap-4">
                        <a
                            href="/dashboard/requisitions/new"
                            className="group p-5 rounded-2xl bg-white/[0.03] border border-white/5 hover:bg-scube-primary/10 hover:border-scube-primary/20 transition-all flex items-center gap-4"
                        >
                            <div className="p-3 bg-scube-primary/10 rounded-xl text-scube-primary group-hover:scale-110 transition-transform">
                                <ClipboardList size={20} />
                            </div>
                            <div className="text-left">
                                <p className="text-sm font-bold">Procurement</p>
                                <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">New Requisition</p>
                            </div>
                        </a>
                        <a
                            href="/dashboard/revenue/new"
                            className="group p-5 rounded-2xl bg-white/[0.03] border border-white/5 hover:bg-emerald-500/10 hover:border-emerald-500/20 transition-all flex items-center gap-4"
                        >
                            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-500 group-hover:scale-110 transition-transform">
                                <DollarSign size={20} />
                            </div>
                            <div className="text-left">
                                <p className="text-sm font-bold">Invoicing</p>
                                <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">Record Revenue</p>
                            </div>
                        </a>
                        <a
                            href="/dashboard/projects"
                            className="group p-5 rounded-2xl bg-white/[0.03] border border-white/5 hover:bg-blue-500/10 hover:border-blue-500/20 transition-all flex items-center gap-4"
                        >
                            <div className="p-3 bg-blue-500/10 rounded-xl text-blue-500 group-hover:scale-110 transition-transform">
                                <Building2 size={20} />
                            </div>
                            <div className="text-left">
                                <p className="text-sm font-bold">Portfolio</p>
                                <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">Manage Projects</p>
                            </div>
                        </a>
                        <a
                            href="/dashboard/reports"
                            className="group p-5 rounded-2xl bg-white/[0.03] border border-white/5 hover:bg-scube-secondary/10 hover:border-scube-secondary/20 transition-all flex items-center gap-4"
                        >
                            <div className="p-3 bg-scube-secondary/20 rounded-xl text-scube-secondary group-hover:scale-110 transition-transform">
                                <TrendingUp size={20} />
                            </div>
                            <div className="text-left">
                                <p className="text-sm font-bold">Intelligence</p>
                                <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">Business Analytics</p>
                            </div>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}

import { ClipboardCheck } from "lucide-react";
