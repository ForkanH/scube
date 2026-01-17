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
    ChevronRight,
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
        banks: [] as any[],
        projects: [] as any[],
    };

    try {
        const isEmployee = session?.role === "EMPLOYEE";
        const assignedProjects = session?.permissions || [];

        const baseWhere = isEmployee ? { projectId: { in: assignedProjects } } : {};

        const [incomeResult, expenseResult, projectCount, pendingCount, banks, projectData] = await Promise.all([
            prisma.transaction.aggregate({
                where: { ...baseWhere, type: "CREDIT" },
                _sum: { amount: true },
            }),
            prisma.transaction.aggregate({
                where: { ...baseWhere, type: "DEBIT" },
                _sum: { amount: true },
            }),
            prisma.project.count({
                where: isEmployee ? { id: { in: assignedProjects } } : {},
            }),
            prisma.transaction.count({
                where: { ...baseWhere, status: "PENDING" }
            }),
            prisma.bank.findMany({
                orderBy: { bankName: "asc" }
            }),
            prisma.project.findMany({
                where: isEmployee ? { id: { in: assignedProjects } } : {},
                include: {
                    transactions: {
                        select: { amount: true, type: true }
                    }
                }
            })
        ]);

        stats = {
            totalIncome: incomeResult._sum.amount || 0,
            totalExpense: expenseResult._sum.amount || 0,
            projectCount,
            pendingRequests: pendingCount,
            banks,
            projects: projectData.map(p => {
                const revenue = p.transactions.filter(t => t.type === "CREDIT").reduce((s, t) => s + t.amount, 0);
                const expense = p.transactions.filter(t => t.type === "DEBIT").reduce((s, t) => s + t.amount, 0);
                return {
                    id: p.id,
                    name: p.name,
                    revenue,
                    expense,
                    profit: revenue - expense
                };
            }).sort((a, b) => b.profit - a.profit).slice(0, 5)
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
            color: "text-scube-primary",
            bgColor: "bg-scube-primary/10",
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
            color: "text-scube-primary",
            bgColor: "bg-scube-primary/10",
        },
    ];

    return (
        <div className="space-y-16">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                    <h1 className="text-4xl md:text-5xl font-display font-black tracking-tight text-foreground">
                        Overview<span className="text-scube-primary">.</span>
                    </h1>
                    <p className="text-muted-foreground font-medium mt-3 text-sm md:text-base">
                        Welcome back, <span className="text-foreground font-bold">{session?.name?.split(" ")[0]}</span>. Your portfolio is performing as expected.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="px-4 py-2 bg-secondary rounded-2xl border border-border flex items-center gap-2">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Systems Active</span>
                    </div>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 md:gap-8">
                {statCards.map((stat, idx) => (
                    <div key={idx} className="card-minimal group hover:bg-white/[0.04] dark:hover:bg-white/[0.04] transition-all duration-500 cursor-default relative overflow-hidden flex flex-col gap-6">
                        <div className="flex items-center justify-between">
                            <div className={`p-3 rounded-2xl ${stat.bgColor} ${stat.color} transition-transform group-hover:scale-110 duration-500`}>
                                <stat.icon size={20} />
                            </div>
                            <span className={`text-[11px] font-black px-2 py-0.5 rounded-lg ${stat.bgColor} ${stat.color}`}>
                                {stat.trend}
                            </span>
                        </div>
                        <div>
                            <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-[0.15em] mb-1">{stat.title}</p>
                            <h3 className="text-2xl 2xl:text-3xl font-display font-black text-foreground tracking-tight truncate">{stat.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Portfolio Ridge */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                {/* Bank Liquidity */}
                <div className="xl:col-span-4 space-y-8">
                    <h2 className="text-2xl font-display font-black flex items-center gap-3">
                        Bank Liquidity
                        <span className="px-3 py-1 bg-secondary text-muted-foreground text-[10px] font-black uppercase tracking-widest rounded-full">
                            {stats.banks.length} Accounts
                        </span>
                    </h2>
                    <div className="grid grid-cols-1 gap-4">
                        {stats.banks.map((bank, i) => (
                            <div key={i} className="card-minimal flex items-center gap-4 p-5">
                                <div className="p-3 bg-scube-primary/10 text-scube-primary rounded-xl">
                                    <Building2 size={18} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground truncate">{bank.bankName}</p>
                                    <p className="font-bold text-sm truncate">{bank.accountName}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-black font-mono text-scube-primary">{formatCurrency(bank.balance)}</p>
                                    <p className="text-[9px] font-bold text-muted-foreground uppercase">Balance</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Performance & Actions */}
                <div className="xl:col-span-8 space-y-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        {/* Project Performance */}
                        <div className="space-y-8">
                            <h2 className="text-2xl font-display font-black">Performance</h2>
                            <div className="space-y-4">
                                {stats.projects.map((project, i) => (
                                    <div key={i} className="group flex items-center justify-between p-4 rounded-2xl bg-secondary/20 border border-transparent hover:border-border transition-all">
                                        <div className="flex items-center gap-4">
                                            <div className="w-8 h-8 rounded-full bg-scube-primary/10 text-scube-primary flex items-center justify-center font-black text-xs">
                                                {i + 1}
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm truncate max-w-[120px]">{project.name}</p>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <div className="w-1 h-1 rounded-full bg-emerald-500" />
                                                    <p className="text-[9px] font-bold text-muted-foreground uppercase">Active Yield</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className={`text-sm font-black font-mono ${project.profit >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                                                {formatCurrency(project.profit)}
                                            </p>
                                            <p className="text-[9px] font-bold text-muted-foreground uppercase">Net Margin</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Tactical Actions */}
                        <div className="space-y-8">
                            <h2 className="text-2xl font-display font-black text-foreground">Quick Ops</h2>
                            <div className="grid grid-cols-1 gap-4">
                                {[
                                    { href: "/dashboard/requisitions/new", label: "Procurement", sub: "New Requisition", icon: ClipboardList, color: "text-scube-primary", bg: "bg-scube-primary/5" },
                                    { href: "/dashboard/revenue/new", label: "Invoicing", sub: "Record Revenue", icon: DollarSign, color: "text-scube-primary", bg: "bg-scube-primary/5" },
                                    { href: "/dashboard/projects", label: "Portfolio", sub: "Manage Projects", icon: Building2, color: "text-scube-primary", bg: "bg-scube-primary/5" },
                                    { href: "/dashboard/reports", label: "Intelligence", sub: "Business Analytics", icon: TrendingUp, color: "text-scube-primary", bg: "bg-scube-primary/5" }
                                ].map((action, i) => (
                                    <a
                                        key={i}
                                        href={action.href}
                                        className="group p-5 rounded-2xl bg-secondary/30 dark:bg-white/[0.02] border border-transparent hover:border-border dark:hover:border-white/10 transition-all duration-300 flex items-center gap-4"
                                    >
                                        <div className={`p-3 ${action.bg} ${action.color} rounded-xl group-hover:scale-110 transition-transform duration-500`}>
                                            <action.icon size={18} />
                                        </div>
                                        <div className="text-left flex-1">
                                            <p className="font-display font-black text-base tracking-tight">{action.label}</p>
                                            <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-bold mt-0.5">{action.sub}</p>
                                        </div>
                                        <ChevronRight size={16} className="text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                                    </a>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Ridge - Pending Tasks */}
            <div className="space-y-8">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-display font-black flex items-center gap-3">
                        Action Items
                        {stats.pendingRequests > 0 && (
                            <span className="px-3 py-1 bg-scube-primary text-white text-[10px] font-black uppercase tracking-widest rounded-full">
                                {stats.pendingRequests}
                            </span>
                        )}
                    </h2>
                </div>

                <div className="card-minimal border-dashed border-border group min-h-[300px] flex flex-col items-center justify-center text-center p-12">
                    {stats.pendingRequests === 0 ? (
                        <div className="space-y-6">
                            <div className="w-20 h-20 bg-emerald-500/5 rounded-[2rem] flex items-center justify-center mx-auto border border-emerald-500/10 group-hover:scale-110 transition-transform duration-500">
                                <ClipboardCheck className="text-emerald-500" size={28} />
                            </div>
                            <div>
                                <p className="text-lg font-display font-black tracking-tight">Clear Protocol</p>
                                <p className="text-muted-foreground text-sm max-w-sm mx-auto mt-2 font-medium">All administrative requests have been processed.</p>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-8 w-full max-w-md">
                            <div className="w-20 h-20 bg-scube-primary/5 rounded-[2rem] flex items-center justify-center mx-auto border border-scube-primary/10 group-hover:scale-110 transition-transform duration-500">
                                <FileText className="text-scube-primary" size={28} />
                            </div>
                            <div className="space-y-3">
                                <p className="text-xl font-display font-black tracking-tight">Pending Auth Required</p>
                                <p className="text-muted-foreground text-sm font-medium">You have <span className="text-foreground font-bold">{stats.pendingRequests} transactions</span> awaiting validation.</p>
                            </div>
                            <a
                                href={["SUPER_ADMIN", "DIRECTOR", "ADMIN"].includes(session?.role || "") ? "/dashboard/pending" : "/dashboard/requisitions?status=pending"}
                                className="btn-primary w-full h-14 text-xs uppercase tracking-[0.2em] font-black group/btn"
                            >
                                Access Portal
                                <ArrowUpRight size={16} className="group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
                            </a>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

import { ClipboardCheck } from "lucide-react";
