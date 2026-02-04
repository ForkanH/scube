"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Loader2, ClipboardList, Plus, Trash2, CheckCircle2, X, AlertCircle } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import CustomSelect from "@/components/CustomSelect";
import ComboSelect from "@/components/ComboSelect";
import BankAutocomplete from "@/components/BankAutocomplete";

interface Project {
    id: string;
    name: string;
}

interface Category {
    id: string;
    categoryId: string;
    categoryName: string;
    subCategoryName: string;
}

interface Party {
    id: string;
    name: string;
}

interface Entry {
    id: string;
    projectId: string;
    categoryName: string;
    subcategoryId: string;
    partyId: string;
    partyName: string;
    amount: string;
    description: string;
}

const createEmptyEntry = (): Entry => ({
    id: `entry-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    projectId: "",
    categoryName: "",
    subcategoryId: "",
    partyId: "",
    partyName: "",
    amount: "",
    description: "",
});

export default function NewRequisitionPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [projects, setProjects] = useState<Project[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [parties, setParties] = useState<Party[]>([]);

    const [entries, setEntries] = useState<Entry[]>([createEmptyEntry()]);
    const [bankDetails, setBankDetails] = useState({
        bankName: "",
        accountName: "",
        accountNumber: "",
    });

    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [errorField, setErrorField] = useState<string | null>(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [batchId, setBatchId] = useState<string | null>(null);

    // Get unique category names
    const uniqueCategories = Array.from(
        new Set(categories.map((c) => c.categoryName))
    ).map((name) => ({ id: name, name }));

    // Get subcategories for a given category name
    const getSubcategories = useCallback((categoryName: string) => {
        return categories
            .filter((c) => c.categoryName === categoryName)
            .map((c) => ({ id: c.id, name: c.subCategoryName }));
    }, [categories]);

    // Calculate total
    const totalAmount = entries.reduce((sum, entry) => {
        const amount = parseFloat(entry.amount) || 0;
        return sum + amount;
    }, 0);

    // Format currency
    const formatCurrency = (amount: number) => {
        return `৳${amount.toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    useEffect(() => {
        // Fetch dropdown data
        Promise.all([
            fetch("/api/projects").then((r) => r.json()),
            fetch("/api/categories?type=DEBIT").then((r) => r.json()),
            fetch("/api/parties").then((r) => r.json()),
        ]).then(([projectsData, categoriesData, partiesData]) => {
            setProjects(projectsData.data || []);
            setCategories(categoriesData.data || []);
            setParties(partiesData.data || []);
        }).catch(console.error);
    }, []);

    const addEntry = () => {
        setEntries([...entries, createEmptyEntry()]);
    };

    const removeEntry = (entryId: string) => {
        if (entries.length > 1) {
            setEntries(entries.filter((e) => e.id !== entryId));
        }
    };

    const updateEntry = (entryId: string, field: keyof Entry, value: string) => {
        setEntries(entries.map((entry) => {
            if (entry.id !== entryId) return entry;

            const updated = { ...entry, [field]: value };

            // Reset subcategory when category changes
            if (field === "categoryName") {
                updated.subcategoryId = "";
            }

            return updated;
        }));
    };

    const handlePartyChange = (entryId: string, value: string, name?: string) => {
        setEntries(entries.map((entry) => {
            if (entry.id !== entryId) return entry;

            // Check if it's a new party (starts with "NEW:")
            if (value.startsWith("NEW:")) {
                return {
                    ...entry,
                    partyId: value,
                    partyName: name || value.replace("NEW:", ""),
                };
            }

            // Existing party
            const party = parties.find((p) => p.id === value);
            return {
                ...entry,
                partyId: value,
                partyName: party?.name || "",
            };
        }));
    };

    const validateForm = (): boolean => {
        // Check all entries
        for (const entry of entries) {
            if (!entry.projectId) {
                setErrorMessage("Please select a Project for this item.");
                setErrorField(`project-${entry.id}`);
                return false;
            }
            if (!entry.categoryName) {
                setErrorMessage("Please select a Category for this item.");
                setErrorField(`category-${entry.id}`);
                return false;
            }
            if (!entry.subcategoryId) {
                setErrorMessage("Please select a Subcategory for this item.");
                setErrorField(`subcategory-${entry.id}`);
                return false;
            }
            if (!entry.partyId) {
                setErrorMessage("Please specify who to pay (Pay to) for this item.");
                setErrorField(`party-${entry.id}`);
                return false;
            }
            const amount = parseFloat(entry.amount);
            if (!amount || amount <= 0) {
                setErrorMessage("Please enter a valid amount for this item.");
                setErrorField(`amount-${entry.id}`);
                return false;
            }
        }

        // Check bank details
        if (!bankDetails.bankName) {
            setErrorMessage("Please provide the Bank Name.");
            setErrorField("bank-details");
            return false;
        }
        if (!bankDetails.accountNumber) {
            setErrorMessage("Please provide the Account Number.");
            setErrorField("bank-details");
            return false;
        }
        if (!bankDetails.accountName) {
            setErrorMessage("Please provide the Account Name.");
            setErrorField("bank-details");
            return false;
        }

        return true;
    };

    const handleErrorClose = () => {
        const fieldId = errorField;
        setErrorMessage(null);
        setErrorField(null);

        if (fieldId) {
            setTimeout(() => {
                const element = document.getElementById(fieldId);
                if (element) {
                    element.scrollIntoView({ behavior: "smooth", block: "center" });
                    element.classList.add("error-shake");
                    setTimeout(() => element.classList.remove("error-shake"), 1000);
                }
            }, 100);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage(null);
        setSuccessMessage(null);

        if (!validateForm()) {
            return;
        }

        setIsLoading(true);

        try {
            const payload = {
                entries: entries.map((entry) => ({
                    projectId: entry.projectId,
                    categoryId: entry.subcategoryId,
                    partyName: entry.partyName,
                    amount: parseFloat(entry.amount),
                    description: entry.description || undefined,
                })),
                bankDetails,
            };

            const res = await fetch("/api/transactions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to create requisition");
            }

            // Show success modal
            setBatchId(data.batchId);
            setShowSuccessModal(true);

        } catch (error) {
            console.error(error);
            setErrorMessage(error instanceof Error ? error.message : "Failed to create requisition");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto relative">
            {/* Loading Overlay */}
            <AnimatePresence>
                {isLoading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
                    >
                        <div className="bg-card p-8 rounded-3xl shadow-2xl flex flex-col items-center gap-4">
                            <Loader2 className="animate-spin text-scube-primary" size={48} />
                            <p className="text-lg font-bold text-foreground">Submitting Requisition...</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Success Modal */}
            <AnimatePresence>
                {showSuccessModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-card p-8 rounded-3xl shadow-2xl max-w-md w-full text-center"
                        >
                            <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                                <CheckCircle2 className="text-green-500" size={48} />
                            </div>
                            <h2 className="text-2xl font-bold text-foreground mb-2">
                                Payment Request Sent!
                            </h2>
                            <p className="text-muted-foreground mb-4">
                                Your request has been sent successfully.
                            </p>
                            <div className="bg-secondary/50 rounded-xl px-4 py-3 mb-6">
                                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Tracking ID</span>
                                <p className="text-lg font-mono font-bold text-scube-primary mt-1">{batchId}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowSuccessModal(false);
                                    setBatchId(null);
                                    setEntries([createEmptyEntry()]);
                                    setBankDetails({ bankName: "", accountName: "", accountNumber: "" });
                                }}
                                className="w-full btn-primary py-3 font-bold uppercase tracking-wider"
                            >
                                Make Another Request
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Error Modal */}
            <AnimatePresence>
                {errorMessage && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-md z-50 flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="bg-card/90 backdrop-blur-2xl p-10 rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] max-w-sm w-full text-center border border-white/10 relative overflow-hidden group"
                        >
                            {/* Decorative Background Element */}
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-50" />

                            <div className="w-20 h-20 bg-red-500/10 rounded-3xl flex items-center justify-center mx-auto mb-8 transform group-hover:rotate-12 transition-transform duration-500">
                                <AlertCircle className="text-red-500" size={40} />
                            </div>

                            <h2 className="text-2xl font-bold text-white mb-3 tracking-tight">
                                Wait a moment
                            </h2>
                            <p className="text-slate-400 mb-10 text-sm leading-relaxed px-4">
                                {errorMessage}
                            </p>

                            <button
                                type="button"
                                onClick={handleErrorClose}
                                className="w-full py-4 rounded-2xl bg-white text-black font-black uppercase tracking-widest text-xs hover:bg-slate-200 transition-all active:scale-[0.98] shadow-xl shadow-white/5"
                            >
                                Correct Details
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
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
                        <h1 className="text-3xl font-bold text-foreground font-display">Create New Requisition</h1>
                        <p className="text-muted-foreground font-medium mt-1">
                            Fill in the details below to request a payment for your project.
                        </p>
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {successMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="mb-6 p-4 rounded-2xl bg-green-500/10 border border-green-500/30 text-green-500 font-semibold"
                    >
                        {successMessage}
                    </motion.div>
                )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} noValidate>
                {/* Section 1: Purchase Details */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="card shadow-2xl border-none backdrop-blur-xl bg-card/80 p-8 md:p-10 mb-8"
                >
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-lg font-bold text-foreground uppercase tracking-wider">
                            Requisition Items
                        </h2>
                    </div>

                    <div className="space-y-8">
                        {entries.map((entry, index) => (
                            <motion.div
                                key={entry.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                className="p-6 rounded-2xl bg-secondary/30 dark:bg-white/[0.02] border border-border/50 relative"
                            >
                                {/* Entry Header */}
                                <div className="flex items-center justify-between mb-6">
                                    <span className="text-xs font-black text-muted-foreground uppercase tracking-widest">
                                        Item #{index + 1}
                                    </span>
                                    {entries.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeEntry(entry.id)}
                                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors text-xs font-bold"
                                        >
                                            <Trash2 size={14} />
                                            Remove
                                        </button>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Project */}
                                    <div id={`project-${entry.id}`} className="transition-all">
                                        <CustomSelect
                                            label="Project Name"
                                            options={projects.map((p) => ({ id: p.id, name: p.name }))}
                                            value={entry.projectId}
                                            onChange={(val) => updateEntry(entry.id, "projectId", val)}
                                            placeholder="Select Project"
                                        />
                                    </div>

                                    {/* Category */}
                                    <div id={`category-${entry.id}`} className="transition-all">
                                        <CustomSelect
                                            label="Category"
                                            options={uniqueCategories}
                                            value={entry.categoryName}
                                            onChange={(val) => updateEntry(entry.id, "categoryName", val)}
                                            placeholder="Select Category"
                                        />
                                    </div>

                                    {/* Subcategory */}
                                    <div id={`subcategory-${entry.id}`} className="transition-all">
                                        <CustomSelect
                                            label="Subcategory"
                                            options={getSubcategories(entry.categoryName)}
                                            value={entry.subcategoryId}
                                            onChange={(val) => updateEntry(entry.id, "subcategoryId", val)}
                                            placeholder={entry.categoryName ? "Select Subcategory" : "Select Category first"}
                                            className={!entry.categoryName ? "opacity-50 pointer-events-none" : ""}
                                        />
                                    </div>

                                    {/* Pay to */}
                                    <div id={`party-${entry.id}`} className="transition-all">
                                        <ComboSelect
                                            label="Pay to"
                                            options={parties.map((p) => ({ id: p.id, name: p.name }))}
                                            value={entry.partyId}
                                            onChange={(val, name) => handlePartyChange(entry.id, val, name)}
                                            placeholder="Select or add payee"
                                            allowCustom
                                            required
                                        />
                                    </div>

                                    {/* Amount */}
                                    <div id={`amount-${entry.id}`} className="space-y-2 transition-all">
                                        <label className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest ml-1 font-sans">
                                            Amount (Tk)<span className="text-red-500 ml-0.5">*</span>
                                        </label>
                                        <div className="relative">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-scube-primary font-mono">৳</span>
                                            <input
                                                type="number"
                                                value={entry.amount}
                                                onChange={(e) => updateEntry(entry.id, "amount", e.target.value)}
                                                onWheel={(e) => (e.target as HTMLInputElement).blur()}
                                                placeholder="0.00"
                                                className="w-full h-14 pl-10 pr-4 rounded-2xl bg-secondary/50 dark:bg-white/[0.03] border border-transparent focus:border-scube-primary/50 focus:ring-4 focus:ring-scube-primary/10 font-mono font-bold text-lg outline-none transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                min="0"
                                                step="0.01"
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Description */}
                                <div className="mt-6 space-y-2">
                                    <label className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest ml-1 font-sans">
                                        Description (Optional)
                                    </label>
                                    <textarea
                                        value={entry.description}
                                        onChange={(e) => updateEntry(entry.id, "description", e.target.value)}
                                        placeholder="Add details about this expense..."
                                        className="w-full min-h-[80px] px-4 py-3 rounded-2xl bg-secondary/50 dark:bg-white/[0.03] border border-transparent focus:border-scube-primary/50 focus:ring-4 focus:ring-scube-primary/10 text-sm font-medium outline-none transition-all resize-none"
                                    />
                                </div>
                            </motion.div>
                        ))}

                        <div className="flex justify-end pt-2">
                            <button
                                type="button"
                                onClick={addEntry}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-scube-primary/10 text-scube-primary hover:bg-scube-primary/20 transition-all font-bold text-xs border border-scube-primary/20"
                            >
                                <Plus size={14} />
                                Add Another Item
                            </button>
                        </div>
                    </div>
                </motion.div>

                {/* Section 2: Bank Details */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="card shadow-2xl border-none backdrop-blur-xl bg-card/80 p-8 md:p-10 mb-8"
                    id="bank-details"
                >
                    <h2 className="text-lg font-bold text-foreground uppercase tracking-wider mb-8">
                        Bank Account Details (Where to Send Money)
                    </h2>

                    <BankAutocomplete
                        value={bankDetails}
                        onChange={setBankDetails}
                    />

                    {/* Total Amount Display */}
                    <div className="mt-8 p-6 rounded-2xl bg-gradient-to-r from-scube-primary/10 to-scube-secondary/10 border border-scube-primary/20">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
                                Total Amount to Pay
                            </span>
                            <span className="text-3xl font-black text-scube-primary font-mono">
                                {formatCurrency(totalAmount)}
                            </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                            Total from {entries.length} {entries.length === 1 ? "item" : "items"}
                        </p>
                    </div>
                </motion.div>

                {/* Submit Button */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full btn-primary flex items-center justify-center gap-3 py-4 font-black uppercase tracking-[0.2em] transform active:scale-[0.98] transition-all disabled:opacity-50"
                    >
                        {isLoading ? (
                            <Loader2 className="animate-spin" size={24} />
                        ) : (
                            <>
                                <Save size={24} />
                                Save and Submit request
                            </>
                        )}
                    </button>
                    <p className="text-center text-[9px] text-muted-foreground mt-4 font-black uppercase tracking-widest opacity-60">
                        Your data is safely secured with S Cube ERP
                    </p>
                </motion.div>
            </form>
        </div>
    );
}
