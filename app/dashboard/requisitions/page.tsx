import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";
import {
    Plus,
    FileText,
    CheckCircle,
    Clock,
    XCircle,
    ClipboardList,
    Search,
    Filter,
    ArrowUpRight,
    Loader2,
    Calendar,
    Briefcase,
    Tag,
    History,
    Pencil,
    Trash2
} from "lucide-react";
import DownloadPDFButton from "@/components/DownloadPDFButton";
import DeleteTransactionButton from "@/components/DeleteTransactionButton";
import TooltipLink from "@/components/TooltipLink";

export default async function RequisitionsPage() {
    const session = await getSession();

    let transactions: Array<{
        id: string;
        date: Date;
        description: string | null;
        amount: number;
        status: string;
        voucherNo: string | null;
        moneyReceiptNo: string | null;
        receiptUrl: string | null;
        project: { name: string } | null;
        category: { subCategoryName: string } | null;
    }> = [];

    try {
        const isEmployee = session?.role === "EMPLOYEE";
        const assignedProjects = session?.permissions || [];

        const where: any = { type: "DEBIT" };
        if (isEmployee) {
            where.projectId = { in: assignedProjects };
        }

        transactions = await prisma.transaction.findMany({
            where,
            include: {
                project: true,
                category: true,
            },
            orderBy: { date: "desc" },
            take: 50,
        });
    } catch {
        // DB not ready
    }

    const getStatusStyle = (status: string) => {
        switch (status) {
            case "PENDING":
                return "bg-amber-500/10 text-amber-500 border-amber-500/20";
            case "APPROVED":
                return "bg-blue-500/10 text-blue-500 border-blue-500/20";
            case "PAID":
                return "bg-scube-primary/10 text-scube-primary border-scube-primary/20";
            case "REJECTED":
                return "bg-red-500/10 text-red-500 border-red-500/20";
            default:
                return "bg-gray-500/10 text-gray-500 border-gray-500/20";
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "PENDING": return <Clock size={10} />;
            case "APPROVED": return <CheckCircle size={10} />;
            case "PAID": return <CheckCircle size={10} />;
            case "REJECTED": return <XCircle size={10} />;
            default: return null;
        }
    };

    return (
        <div className="space-y-8 max-w-7xl mx-auto">
            {/* Header section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <div className="p-2.5 md:p-3 bg-scube-primary/10 rounded-xl md:2xl">
                        <ClipboardList className="text-scube-primary" size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display">Requisitions</h1>
                        <p className="text-xs md:text-muted-foreground font-medium mt-1">Manage project expense requests</p>
                    </div>
                </div>

                {(session?.role === "SUPER_ADMIN" ||
                    session?.role === "ADMIN" ||
                    session?.role === "EMPLOYEE") && (
                        <Link href="/dashboard/requisitions/new" className="btn-primary group">
                            <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                            New Requisition
                        </Link>
                    )}
            </div>

            {/* Quick Stats/Filters Placeholder */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-card/50 backdrop-blur-xl border border-white/5 p-4 rounded-xl md:2xl flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
                        <History size={20} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Recent Submissions</p>
                        <p className="text-xl font-bold text-foreground">{transactions.length}</p>
                    </div>
                </div>
                <div className="bg-card/50 backdrop-blur-xl border border-white/5 p-4 rounded-xl md:2xl flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-scube-primary/10 flex items-center justify-center text-scube-primary">
                        <CheckCircle size={20} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Settled Payments</p>
                        <p className="text-xl font-bold text-foreground">
                            {transactions.filter(t => t.status === "PAID").length}
                        </p>
                    </div>
                </div>
                <div className="relative group sm:col-span-2 lg:col-span-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-scube-primary transition-colors" size={18} />
                    <input
                        type="text"
                        placeholder="Search records..."
                        className="w-full h-12 md:h-full bg-card/50 backdrop-blur-xl border border-white/5 pl-12 pr-4 rounded-xl md:2xl focus:ring-1 focus:ring-scube-primary outline-none transition-all text-sm font-medium"
                    />
                </div>
            </div>

            {/* Main Content Table */}
            <div className="card border-none shadow-2xl overflow-hidden bg-white/5 backdrop-blur-xl p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/5 bg-white/[0.02]">
                                <th className="px-6 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                                    <div className="flex items-center gap-2"><Calendar size={12} /> Date</div>
                                </th>
                                <th className="px-6 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                                    <div className="flex items-center gap-2"><Briefcase size={12} /> Project</div>
                                </th>
                                <th className="px-6 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                                    <div className="flex items-center gap-2"><Tag size={12} /> Category</div>
                                </th>
                                <th className="px-6 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest text-right">Amount</th>
                                <th className="px-6 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest text-center">Status</th>
                                <th className="px-6 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest text-center">Voucher</th>
                                <th className="px-6 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {transactions.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="text-center py-24">
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="p-4 bg-white/5 rounded-full">
                                                <FileText className="text-muted-foreground/30" size={48} />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold text-foreground font-display">No Requisitions Found</h3>
                                                <p className="text-muted-foreground mt-2 max-w-xs mx-auto">Create your first requisition to see it appear here in the ledger.</p>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                transactions.map((tx) => (
                                    <tr
                                        key={tx.id}
                                        className="hover:bg-white/[0.03] transition-colors group"
                                    >
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                                                {formatDate(tx.date)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold text-foreground mb-0.5">{tx.project?.name || "No Project"}</span>
                                                <span className="text-[11px] text-muted-foreground font-medium italic truncate max-w-[180px]">
                                                    {tx.description || "N/A"}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className="text-xs font-black uppercase tracking-wider text-muted-foreground/60 bg-white/5 px-2 py-1 rounded-md">
                                                {tx.category?.subCategoryName || "Miscellaneous"}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 text-right">
                                            <span className="text-sm font-black font-mono text-foreground tracking-tight">
                                                {formatCurrency(tx.amount)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex justify-center">
                                                <span className={`px-3 py-1 rounded-full text-[10px] font-black tracking-widest border flex items-center gap-1.5 uppercase ${getStatusStyle(tx.status)}`}>
                                                    {getStatusIcon(tx.status)}
                                                    {tx.status}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex justify-center gap-2">
                                                {tx.status === "PAID" && (
                                                    <DownloadPDFButton transactionId={tx.id} type="voucher" />
                                                )}
                                                {tx.receiptUrl && (
                                                    <DownloadPDFButton type="bank_receipt" url={tx.receiptUrl} />
                                                )}
                                                {!tx.receiptUrl && tx.status !== "PAID" && (
                                                    <div className="h-2 w-2 rounded-full bg-white/10" />
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex justify-end gap-2">
                                                {(session?.role !== "EMPLOYEE" || tx.status === "PENDING") && (
                                                    <TooltipLink
                                                        href={`/dashboard/requisitions/edit/${tx.id}`}
                                                        className="p-2 hover:bg-white/10 rounded-lg text-muted-foreground hover:text-scube-primary transition-colors"
                                                        content="Edit Record"
                                                        position="left"
                                                    >
                                                        <Pencil size={14} />
                                                    </TooltipLink>
                                                )}
                                                {session?.role !== "EMPLOYEE" && (
                                                    <DeleteTransactionButton id={tx.id} />
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
