"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Loader2, Landmark, Coins, Receipt } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import CustomSelect from "@/components/CustomSelect";
import CustomDatePicker from "@/components/CustomDatePicker";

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

export default function NewRevenuePage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [projects, setProjects] = useState<Project[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [banks, setBanks] = useState<Bank[]>([]);

    const [formData, setFormData] = useState({
        date: new Date().toISOString().split("T")[0],
        projectId: "",
        categoryId: "",
        bankId: "",
        receivedFrom: "",
        amount: "",
        description: "",
        transactionRef: "",
    });

    useEffect(() => {
        // Fetch dropdown data
        Promise.all([
            fetch("/api/projects").then((r) => r.json()),
            fetch("/api/categories?type=CREDIT").then((r) => r.json()),
            fetch("/api/banks").then((r) => r.json()),
        ]).then(([projectsData, categoriesData, banksData]) => {
            setProjects(projectsData.data || []);
            setCategories(categoriesData.data || []);
            setBanks(banksData.data || []);
        }).catch(console.error);
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const res = await fetch("/api/transactions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    date: formData.date,
                    projectId: formData.projectId,
                    categoryId: formData.categoryId,
                    bankId: formData.bankId,
                    partyName: formData.receivedFrom,
                    amount: parseFloat(formData.amount),
                    description: formData.description,
                    transactionRef: formData.transactionRef,
                    type: "CREDIT",
                }),
            });

            if (!res.ok) {
                throw new Error("Failed to create revenue entry");
            }

            router.push("/dashboard/revenue");
            router.refresh();
        } catch (error) {
            console.error(error);
            alert("Failed to create revenue entry");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="mb-10">
                <Link
                    href="/dashboard/revenue"
                    className="inline-flex items-center gap-2 text-muted-foreground hover:text-scube-primary mb-6 transition-colors font-black uppercase text-[10px] tracking-widest group"
                >
                    <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Revenue
                </Link>
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-scube-primary/10 rounded-2xl">
                        <Receipt className="text-scube-primary" size={32} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-foreground font-display">Register Revenue</h1>
                        <p className="text-muted-foreground font-medium mt-1">
                            Record new income from clients or project milestones
                        </p>
                    </div>
                </div>
            </div>

            {/* Form */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card shadow-2xl border-none backdrop-blur-xl bg-card/80 p-8 md:p-10"
            >
                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Date */}
                        <CustomDatePicker
                            label="Receipt Date"
                            value={formData.date}
                            onChange={(val: string) => setFormData({ ...formData, date: val })}
                            placeholder="Select Date"
                            required
                        />

                        {/* Amount */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Credit Amount (BDT)</label>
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
                            label="Assigned Project"
                            options={projects.map(p => ({ id: p.id, name: p.name }))}
                            value={formData.projectId}
                            onChange={(val: string) => setFormData({ ...formData, projectId: val })}
                            placeholder="Select Project"
                        />

                        {/* Category */}
                        <CustomSelect
                            label="Revenue Stream"
                            options={categories.map(c => ({ id: c.id, name: `${c.categoryName} - ${c.subCategoryName}` }))}
                            value={formData.categoryId}
                            onChange={(val: string) => setFormData({ ...formData, categoryId: val })}
                            placeholder="Select Category"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Received From */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Received From (Client/Entity)</label>
                            <input
                                type="text"
                                value={formData.receivedFrom}
                                onChange={(e) => setFormData({ ...formData, receivedFrom: e.target.value })}
                                placeholder="Enter client or entity name"
                                className="input-field h-14 font-bold"
                                required
                            />
                        </div>

                        {/* Bank */}
                        <CustomSelect
                            label="Target Deposit Account"
                            options={banks.map(b => ({ id: b.id, name: `${b.accountName} (${b.bankName})` }))}
                            value={formData.bankId}
                            onChange={(val: string) => setFormData({ ...formData, bankId: val })}
                            placeholder="Select Bank Account"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Transaction Reference */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Transaction Reference (Optional)</label>
                            <input
                                type="text"
                                value={formData.transactionRef}
                                onChange={(e) => setFormData({ ...formData, transactionRef: e.target.value })}
                                placeholder="Bank transaction ID / Check number"
                                className="input-field h-14 font-mono font-bold"
                            />
                        </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Reference & Breakdown</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Provide any reference numbers or breakdown details..."
                            className="input-field min-h-[120px] py-4 text-base font-medium leading-relaxed"
                            required
                        />
                    </div>

                    {/* Submit */}
                    <div className="pt-6 border-t border-border mt-10">
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full btn-primary flex items-center justify-center gap-3 py-4 font-black uppercase tracking-[0.2em] transform active:scale-[0.98] transition-all disabled:opacity-50"
                        >
                            {isLoading ? (
                                <Loader2 className="animate-spin" size={24} />
                            ) : (
                                <>
                                    <Coins size={24} />
                                    Register Payment
                                </>
                            )}
                        </button>
                        <p className="text-center text-[9px] text-muted-foreground mt-4 font-black uppercase tracking-widest opacity-60">
                            Corporate Ledger Entry &bull; SCUBE Financial Compliance
                        </p>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}
