"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Save, Loader2, ClipboardList, AlertCircle } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import CustomSelect from "@/components/CustomSelect";
import CustomDatePicker from "@/components/CustomDatePicker";
import { useToast } from "@/components/Toast";

interface Project {
    id: string;
    name: string;
}

interface Category {
    id: string;
    categoryName: string;
    subCategoryName: string;
}

interface Bank {
    id: string;
    accountName: string;
    bankName: string;
}

export default function EditRequisitionPage() {
    const router = useRouter();
    const params = useParams();
    const { showToast } = useToast();
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [projects, setProjects] = useState<Project[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [banks, setBanks] = useState<Bank[]>([]);
    const [status, setStatus] = useState("");

    const [formData, setFormData] = useState({
        date: "",
        projectId: "",
        categoryId: "",
        bankId: "",
        partyName: "",
        amount: "",
        description: "",
    });

    useEffect(() => {
        const id = params.id;
        if (!id) return;

        // Fetch everything
        Promise.all([
            fetch(`/api/transactions/${id}`).then((r) => r.json()),
            fetch("/api/projects").then((r) => r.json()),
            fetch("/api/categories?type=DEBIT").then((r) => r.json()),
            fetch("/api/banks").then((r) => r.json()),
        ]).then(([txData, projectsData, categoriesData, banksData]) => {
            if (txData.data) {
                const tx = txData.data;
                setFormData({
                    date: new Date(tx.date).toISOString().split("T")[0],
                    projectId: tx.projectId || "",
                    categoryId: tx.categoryId || "",
                    bankId: tx.bankId || "",
                    partyName: tx.party?.name || "",
                    amount: tx.amount.toString(),
                    description: tx.description || "",
                });
                setStatus(tx.status);
            }
            setProjects(projectsData.data || []);
            setCategories(categoriesData.data || []);
            setBanks(banksData.data || []);
        }).catch(err => {
            console.error(err);
            showToast("Failed to load data", "error");
        }).finally(() => {
            setIsLoading(false);
        });
    }, [params.id, showToast]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);

        try {
            const res = await fetch(`/api/transactions/${params.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    amount: parseFloat(formData.amount),
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Failed to update requisition");
            }

            showToast("Requisition updated successfully", "success");
            router.push("/dashboard/requisitions");
            router.refresh();
        } catch (error: any) {
            console.error(error);
            showToast(error.message, "error");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="animate-spin text-scube-primary" size={40} />
            </div>
        );
    }

    const isLocked = status !== "PENDING";

    return (
        <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="mb-10">
                <Link
                    href="/dashboard/requisitions"
                    className="inline-flex items-center gap-2 text-muted-foreground hover:text-scube-primary mb-6 transition-colors font-black uppercase text-[10px] tracking-widest group"
                >
                    <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Requisitions
                </Link>
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-scube-primary/10 rounded-2xl">
                        <ClipboardList className="text-scube-primary" size={32} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-foreground font-display">Edit Requisition</h1>
                        <p className="text-muted-foreground font-medium mt-1">
                            Modify your expense request details
                        </p>
                    </div>
                </div>
            </div>

            {isLocked && (
                <div className="mb-8 p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center gap-3 text-amber-500">
                    <AlertCircle size={20} />
                    <p className="text-sm font-medium">
                        This requisition is <strong>{status}</strong> and cannot be edited.
                    </p>
                </div>
            )}

            {/* Form */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`card shadow-2xl border-none backdrop-blur-xl bg-card/80 p-8 md:p-10 ${isLocked ? "opacity-60 grayscale-[0.5] pointer-events-none" : ""}`}
            >
                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Date */}
                        <CustomDatePicker
                            label="Application Date"
                            value={formData.date}
                            onChange={(val) => setFormData({ ...formData, date: val })}
                            required
                        />

                        {/* Amount */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Amount (BDT)</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-scube-primary font-mono">৳</span>
                                <input
                                    type="number"
                                    value={formData.amount}
                                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                    placeholder="0,000.00"
                                    className="input-field h-14 pl-10 font-mono font-bold text-lg"
                                    min="1"
                                    required
                                />
                            </div>
                        </div>

                        {/* Project */}
                        <CustomSelect
                            label="S CUBE Project"
                            options={projects.map(p => ({ id: p.id, name: p.name }))}
                            value={formData.projectId}
                            onChange={(val: string) => setFormData({ ...formData, projectId: val })}
                            placeholder="Select Project"
                        />

                        {/* Category */}
                        <CustomSelect
                            label="Expense Category"
                            options={categories.map(c => ({ id: c.id, name: `${c.categoryName} - ${c.subCategoryName}` }))}
                            value={formData.categoryId}
                            onChange={(val: string) => setFormData({ ...formData, categoryId: val })}
                            placeholder="Select Category"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Party Name */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Payable To (Receiver)</label>
                            <input
                                type="text"
                                value={formData.partyName}
                                onChange={(e) => setFormData({ ...formData, partyName: e.target.value })}
                                placeholder="Enter party or employee name"
                                className="input-field h-14 font-bold"
                                required
                            />
                        </div>

                        {/* Bank */}
                        <CustomSelect
                            label="Source Account (Optional)"
                            options={banks.map(b => ({ id: b.id, name: `${b.accountName} (${b.bankName})` }))}
                            value={formData.bankId}
                            onChange={(val: string) => setFormData({ ...formData, bankId: val })}
                            placeholder="Select Bank Account"
                        />
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Purpose & Description</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Provide a detailed reason for this requisition..."
                            className="input-field min-h-[120px] py-4 text-base font-medium leading-relaxed"
                            required
                        />
                    </div>

                    {/* Submit */}
                    <div className="pt-6 border-t border-border mt-10">
                        <button
                            type="submit"
                            disabled={isSaving || isLocked}
                            className="w-full btn-primary flex items-center justify-center gap-3 py-4 font-black uppercase tracking-[0.2em] transform active:scale-[0.98] transition-all disabled:opacity-50"
                        >
                            {isSaving ? (
                                <Loader2 className="animate-spin" size={24} />
                            ) : (
                                <>
                                    <Save size={24} />
                                    Update & Resubmit
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}
