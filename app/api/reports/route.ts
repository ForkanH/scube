import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(request: Request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const startDate = searchParams.get("startDate");
        const endDate = searchParams.get("endDate");
        const projectId = searchParams.get("projectId");
        const bankId = searchParams.get("bankId");
        const partyId = searchParams.get("partyId");

        // Build where clause
        const where: any = {};

        // Role-based scoping for EMPLOYEE
        if (session.role === "EMPLOYEE") {
            const assignedProjects = session.permissions || [];

            if (projectId && projectId !== "ALL") {
                if (!assignedProjects.includes(projectId)) {
                    // Access denied to specific project
                    return NextResponse.json({
                        success: true,
                        data: {
                            summary: { totalRevenue: 0, totalExpense: 0, netProfit: 0, approvedRevenue: 0, paidExpense: 0, pendingCount: 0, transactionCount: 0 },
                            monthly: [], categoryBreakdown: [], projectBreakdown: [], bankBreakdown: [], statusSummary: [],
                            transactions: [], projects: [], banks: [], parties: []
                        }
                    });
                }
                where.projectId = projectId;
            } else {
                // Return data for all assigned projects
                where.projectId = { in: assignedProjects };
            }
        } else {
            // Admin/Super Admin/Director logic
            if (projectId && projectId !== "ALL") {
                where.projectId = projectId;
            }
        }

        if (startDate && endDate) {
            where.date = {
                gte: new Date(startDate),
                lte: new Date(endDate),
            };
        }

        if (bankId && bankId !== "ALL") {
            where.bankId = bankId;
        }

        if (partyId && partyId !== "ALL") {
            where.partyId = partyId;
        }

        // Fetch all required data in parallel
        const [
            transactions,
            projects,
            banks,
            parties,
            monthlyData,
            categoryBreakdown,
            projectBreakdown,
            bankBreakdown,
            statusSummary
        ] = await Promise.all([
            // All transactions for the period
            prisma.transaction.findMany({
                where,
                include: {
                    project: true,
                    category: true,
                    party: true,
                    bank: true,
                },
                orderBy: { date: "desc" },
            }),

            // All projects
            prisma.project.findMany({
                where: session.role === "EMPLOYEE"
                    ? { id: { in: session.permissions || [] } }
                    : {},
                select: { id: true, name: true },
            }),

            // All banks
            prisma.bank.findMany({
                select: { id: true, bankName: true, accountNumber: true },
            }),

            // All parties
            prisma.party.findMany({
                select: { id: true, name: true },
            }),

            // Monthly aggregation
            prisma.transaction.findMany({
                where,
                select: {
                    date: true,
                    type: true,
                    amount: true,
                },
            }).then(txs => {
                const monthlyMap = new Map<string, { revenue: number; expense: number }>();
                txs.forEach(tx => {
                    const month = new Date(tx.date).toISOString().slice(0, 7); // YYYY-MM
                    if (!monthlyMap.has(month)) {
                        monthlyMap.set(month, { revenue: 0, expense: 0 });
                    }
                    const data = monthlyMap.get(month)!;
                    if (tx.type === 'CREDIT') {
                        data.revenue += tx.amount;
                    } else {
                        data.expense += tx.amount;
                    }
                });

                return Array.from(monthlyMap.entries())
                    .map(([month, data]) => ({ month, ...data }))
                    .sort((a, b) => b.month.localeCompare(a.month))
                    .slice(0, 12);
            }),

            // Category breakdown
            prisma.transaction.findMany({
                where,
                select: {
                    type: true,
                    amount: true,
                    category: {
                        select: { subCategoryName: true }
                    }
                },
            }).then(txs => {
                const categoryMap = new Map<string, number>();
                txs.forEach(tx => {
                    const category = tx.category?.subCategoryName || 'Uncategorized';
                    categoryMap.set(category, (categoryMap.get(category) || 0) + tx.amount);
                });

                return Array.from(categoryMap.entries())
                    .map(([category, total]) => ({ category, total }))
                    .sort((a, b) => b.total - a.total);
            }),

            // Project breakdown
            prisma.transaction.findMany({
                where,
                select: {
                    type: true,
                    amount: true,
                    project: {
                        select: { name: true }
                    }
                },
            }).then(txs => {
                const projectMap = new Map<string, { revenue: number; expense: number }>();
                txs.forEach(tx => {
                    const project = tx.project?.name || 'Unassigned';
                    if (!projectMap.has(project)) {
                        projectMap.set(project, { revenue: 0, expense: 0 });
                    }
                    const data = projectMap.get(project)!;
                    if (tx.type === 'CREDIT') {
                        data.revenue += tx.amount;
                    } else {
                        data.expense += tx.amount;
                    }
                });

                return Array.from(projectMap.entries())
                    .map(([project, data]) => ({ project, ...data }))
                    .sort((a, b) => b.revenue - a.revenue);
            }),

            // Bank breakdown
            prisma.transaction.findMany({
                where,
                select: {
                    type: true,
                    amount: true,
                    bank: {
                        select: { bankName: true, accountNumber: true }
                    }
                },
            }).then(txs => {
                const bankMap = new Map<string, { revenue: number; expense: number }>();
                txs.forEach(tx => {
                    const bankKey = tx.bank ? `${tx.bank.bankName} (${tx.bank.accountNumber})` : 'Petty Cash / Other';
                    if (!bankMap.has(bankKey)) {
                        bankMap.set(bankKey, { revenue: 0, expense: 0 });
                    }
                    const data = bankMap.get(bankKey)!;
                    if (tx.type === 'CREDIT') {
                        data.revenue += tx.amount;
                    } else {
                        data.expense += tx.amount;
                    }
                });

                return Array.from(bankMap.entries())
                    .map(([bank, data]) => ({ bank, ...data }))
                    .sort((a, b) => b.revenue - a.revenue);
            }),

            // Status summary
            prisma.transaction.groupBy({
                by: ['status'],
                where,
                _count: true,
                _sum: { amount: true },
            }),
        ]);

        // Calculate summary stats
        const totalRevenue = transactions
            .filter(t => t.type === "CREDIT")
            .reduce((sum, t) => sum + t.amount, 0);

        const totalExpense = transactions
            .filter(t => t.type === "DEBIT")
            .reduce((sum, t) => sum + t.amount, 0);

        const approvedRevenue = transactions
            .filter(t => t.type === "CREDIT" && t.status === "APPROVED")
            .reduce((sum, t) => sum + t.amount, 0);

        const paidExpense = transactions
            .filter(t => t.type === "DEBIT" && t.status === "PAID")
            .reduce((sum, t) => sum + t.amount, 0);

        const pendingCount = transactions.filter(t => t.status === "PENDING").length;

        return NextResponse.json({
            success: true,
            data: {
                summary: {
                    totalRevenue,
                    totalExpense,
                    netProfit: totalRevenue - totalExpense,
                    approvedRevenue,
                    paidExpense,
                    pendingCount,
                    transactionCount: transactions.length,
                },
                monthly: monthlyData,
                categoryBreakdown,
                projectBreakdown,
                bankBreakdown,
                statusSummary,
                transactions,
                projects,
                banks,
                parties,
            },
        });
    } catch (error) {
        console.error("Reports API error:", error);
        return NextResponse.json(
            { error: "Failed to fetch reports" },
            { status: 500 }
        );
    }
}
