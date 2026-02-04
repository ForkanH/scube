"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Loader2, Receipt, Plus, Trash2, CheckCircle2, X, AlertCircle, Coins, CreditCard, Landmark } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import CustomSelect from "@/components/CustomSelect";
import ComboSelect from "@/components/ComboSelect";
import BankAutocomplete from "@/components/BankAutocomplete";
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

interface Party {
    id: string;
    name: string;
}

const FLATS = [
    "S CUBE Hillcrest Flat 3A", "S CUBE Hillcrest Flat 3B", "S CUBE Hillcrest Flat 5A", "S CUBE Hillcrest Flat 5B",
    "S CUBE Hillcrest Flat 7A", "S CUBE Hillcrest Flat 7B", "S CUBE Hillcrest Flat 8A", "S CUBE Hillcrest Flat 8B",
    "S CUBE Hillcrest Flat 9A", "S CUBE Hillcrest Flat 9B",
    "S CUBE Sophia Flat 3A", "S CUBE Sophia Flat 3B", "S CUBE Sophia Flat 3C", "S CUBE Sophia Flat 5A",
    "S CUBE Sophia Flat 5B", "S CUBE Sophia Flat 5C", "S CUBE Sophia Flat 7A", "S CUBE Sophia Flat 7B",
    "S CUBE Sophia Flat 7C", "S CUBE Sophia Flat 8A", "S CUBE Sophia Flat 8B", "S CUBE Sophia Flat 8C",
    "S CUBE Sophia Flat 9A", "S CUBE Sophia Flat 9B", "S CUBE Sophia Flat 9C",
    "S CUBE Islam Flat 3A", "S CUBE Islam Flat 3B", "S CUBE Islam Flat 5A", "S CUBE Islam Flat 5B",
    "S CUBE Islam Flat 6A", "S CUBE Islam Flat 7A", "S CUBE Islam Flat 7B", "S CUBE Islam Flat 8A",
    "CoxTSC PS", "Masumia Madrasha PS", "Mahmudabad PS", "Krishnakumari PS",
    "CoxTSC RA", "Masumia Madrasha RA", "Mahmudabad RA", "Krishnakumari RA",
    "CoxTSC BG", "Masumia Madrasha BG", "Mahmudabad BG", "Krishnakumari BG"
].map(name => ({ id: name, name }));

interface IncomeEntry {
    id: string;
    projectId: string;
    flat: string;
    categoryId: string;
    receivedFrom: string;
    receivedFromId: string;
    amount: string;
    description: string;
}

const createEmptyEntry = (): IncomeEntry => ({
    id: `entry-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    projectId: "",
    flat: "",
    categoryId: "",
    receivedFrom: "",
    receivedFromId: "",
    amount: "",
    description: "",
});

export default function NewRevenuePage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [projects, setProjects] = useState<Project[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [parties, setParties] = useState<Party[]>([]);

    const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
    const [transactionRef, setTransactionRef] = useState("");
    const [entries, setEntries] = useState<IncomeEntry[]>([createEmptyEntry()]);

    const [bankDetails, setBankDetails] = useState({
        bankName: "",
        accountName: "",
        accountNumber: "",
    });

    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [errorField, setErrorField] = useState<string | null>(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [batchId, setBatchId] = useState<string | null>(null);

    // Calculate total
    const totalAmount = entries.reduce((sum, entry) => {
        const amount = parseFloat(entry.amount) || 0;
        return sum + amount;
    }, 0);

    const formatCurrency = (amount: number) => {
        return `৳${amount.toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    useEffect(() => {
        // Fetch dropdown data
        Promise.all([
            fetch("/api/projects").then((r) => r.json()),
            fetch("/api/categories?type=CREDIT").then((r) => r.json()),
            fetch("/api/users?role=CLIENT").then((r) => r.json()),
        ]).then(([projectsData, categoriesData, clientsData]) => {
            setProjects(projectsData.data || []);
            setCategories(categoriesData.data || []);
            setParties(clientsData.data || []);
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

    const updateEntry = (entryId: string, field: keyof IncomeEntry, value: string) => {
        setEntries(entries.map((entry) => {
            if (entry.id !== entryId) return entry;
            let updatedEntry = { ...entry, [field]: value };

            // Dynamic logic: If flat changes, auto-select Project and Category
            if (field === "flat" && value) {
                // 1. Auto-select Project
                const matchingProject = projects.find(p => value.toLowerCase().includes(p.name.toLowerCase()));
                if (matchingProject) {
                    updatedEntry.projectId = matchingProject.id;
                }

                // 2. Auto-select Category
                const matchingCategory = categories.find(c =>
                    c.categoryName.toLowerCase() === "revenue" &&
                    (c.subCategoryName.toLowerCase() === value.toLowerCase() ||
                        c.subCategoryName.toLowerCase().includes(value.toLowerCase()))
                );
                if (matchingCategory) {
                    updatedEntry.categoryId = matchingCategory.id;
                }
            }

            return updatedEntry;
        }));
    };

    const handlePartyChange = (entryId: string, value: string, name?: string) => {
        setEntries(entries.map((entry) => {
            if (entry.id !== entryId) return entry;
            return { ...entry, receivedFromId: value, receivedFrom: name || value };
        }));
    };

    const validateForm = (): boolean => {
        if (!date) {
            setErrorMessage("Please select a Receipt Date.");
            setErrorField("date-field");
            return false;
        }

        // Check entries
        for (const entry of entries) {
            if (!entry.projectId) {
                setErrorMessage("Please select a Project for all items.");
                setErrorField(`project-${entry.id}`);
                return false;
            }
            if (!entry.flat) {
                setErrorMessage("Please select a Flat for all items.");
                setErrorField(`flat-${entry.id}`);
                return false;
            }
            if (!entry.receivedFrom) {
                setErrorMessage("Please specify who the payment is received from for all items.");
                setErrorField(`party-${entry.id}`);
                return false;
            }
            const amount = parseFloat(entry.amount);
            if (!amount || amount <= 0) {
                setErrorMessage("Please enter a valid amount for all items.");
                setErrorField(`amount-${entry.id}`);
                return false;
            }
            if (!entry.categoryId) {
                setErrorMessage("Please select an Income Category for all items.");
                setErrorField(`category-${entry.id}`);
                return false;
            }
        }

        // Bank details
        if (!bankDetails.bankName || !bankDetails.accountNumber || !bankDetails.accountName) {
            setErrorMessage("Please provide complete Bank Details.");
            setErrorField("bank-section");
            return false;
        }

        if (!transactionRef) {
            setErrorMessage("Please provide the Cheque No./ PO No./ Transaction ID.");
            setErrorField("ref-field");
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
        if (!validateForm()) return;

        setIsLoading(true);
        try {
            const payload = {
                type: "CREDIT",
                entries: entries.map((entry) => ({
                    projectId: entry.projectId,
                    categoryId: entry.categoryId,
                    partyName: entry.receivedFrom,
                    amount: parseFloat(entry.amount),
                    description: `[Flat: ${entry.flat}] ${entry.description} | Ref: ${transactionRef}`.trim(),
                })),
                bankDetails: {
                    ...bankDetails,
                },
            };

            const res = await fetch("/api/transactions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed to register revenue");

            setBatchId(data.batchId);
            setShowSuccessModal(true);
        } catch (error) {
            console.error(error);
            setErrorMessage(error instanceof Error ? error.message : "Failed to register revenue");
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
                            <p className="text-lg font-bold text-foreground">Saving Income details...</p>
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
                                Income Recorded Successfully!
                            </h2>
                            <p className="text-muted-foreground mb-4">
                                The payment details have been saved.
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
                                    setDate(new Date().toISOString().split("T")[0]);
                                    setTransactionRef("");
                                    setEntries([createEmptyEntry()]);
                                    setBankDetails({ bankName: "", accountName: "", accountNumber: "" });
                                }}
                                className="w-full btn-primary py-3 font-bold uppercase tracking-wider"
                            >
                                Record Another Payment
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
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-50" />
                            <div className="w-20 h-20 bg-red-500/10 rounded-3xl flex items-center justify-center mx-auto mb-8 transform group-hover:rotate-12 transition-transform duration-500">
                                <AlertCircle className="text-red-500" size={40} />
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-3 tracking-tight">Wait a moment</h2>
                            <p className="text-slate-400 mb-10 text-sm leading-relaxed px-4">{errorMessage}</p>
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

            {/* Header */}
            <div className="mb-10">
                <Link
                    href="/dashboard/revenue"
                    className="inline-flex items-center gap-2 text-muted-foreground hover:text-scube-primary mb-6 transition-colors font-black uppercase text-[10px] tracking-widest group"
                >
                    <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Revenue List
                </Link>
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-scube-primary/10 rounded-2xl">
                        <Receipt className="text-scube-primary" size={32} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-foreground font-display">Record New Income</h1>
                        <p className="text-muted-foreground font-medium mt-1">
                            Fill in the details below to record a payment received from a client.
                        </p>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} noValidate>
                {/* Global Date Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <div id="date-field" className="max-w-xs">
                        <CustomDatePicker
                            label="Receipt Date"
                            value={date}
                            onChange={(val: string) => setDate(val)}
                            placeholder="Select Date"
                            required
                        />
                    </div>
                </motion.div>

                {/* Section 1: Income Entries */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="card shadow-2xl border-none backdrop-blur-xl bg-card/80 p-8 md:p-10 mb-8"
                >
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-lg font-bold text-foreground uppercase tracking-wider flex items-center gap-3">
                            <Coins className="text-scube-primary" size={20} />
                            Income Information
                        </h2>
                    </div>

                    <div className="space-y-8">
                        {entries.map((entry, index) => (
                            <motion.div
                                key={entry.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="p-6 rounded-2xl bg-secondary/30 dark:bg-white/[0.02] border border-border/50 relative"
                            >
                                {/* Entry Header */}
                                <div className="flex items-center justify-between mb-6">
                                    <span className="text-xs font-black text-muted-foreground uppercase tracking-widest">
                                        Income Item #{index + 1}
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
                                    {/* Project Name */}
                                    <div id={`project-${entry.id}`} className="transition-all">
                                        <CustomSelect
                                            label="Building/Project Name"
                                            options={projects.map((p) => ({ id: p.id, name: p.name }))}
                                            value={entry.projectId}
                                            onChange={(val) => updateEntry(entry.id, "projectId", val)}
                                            placeholder="Select Project"
                                        />
                                    </div>

                                    {/* Flat */}
                                    <div id={`flat-${entry.id}`} className="transition-all">
                                        <CustomSelect
                                            label="Unit/Flat Number"
                                            options={FLATS}
                                            value={entry.flat}
                                            onChange={(val) => updateEntry(entry.id, "flat", val)}
                                            placeholder="Select Flat"
                                        />
                                    </div>

                                    {/* Received From */}
                                    <div id={`party-${entry.id}`} className="transition-all">
                                        <div className="flex flex-col gap-1.5">
                                            <CustomSelect
                                                label="Paid By (Client Name)"
                                                options={parties.map((p) => ({ id: p.id, name: p.name }))}
                                                value={entry.receivedFromId}
                                                onChange={(val) => {
                                                    const client = parties.find(p => p.id === val);
                                                    handlePartyChange(entry.id, val, client?.name)
                                                }}
                                                placeholder="Select client account"
                                                required
                                            />
                                            <Link
                                                href="/dashboard/users"
                                                className="text-[9px] font-bold text-scube-primary/60 hover:text-scube-primary uppercase tracking-widest ml-1 transition-colors flex items-center gap-1 w-fit"
                                            >
                                                <Plus size={10} />
                                                Create Client Account in Directory
                                            </Link>
                                        </div>
                                    </div>

                                    {/* Credit Amount */}
                                    <div id={`amount-${entry.id}`} className="space-y-2 transition-all">
                                        <label className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest ml-1 font-sans">
                                            Amount Received (Tk)<span className="text-red-500 ml-0.5">*</span>
                                        </label>
                                        <div className="relative">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-scube-primary font-mono">৳</span>
                                            <input
                                                type="number"
                                                value={entry.amount}
                                                onChange={(e) => updateEntry(entry.id, "amount", e.target.value)}
                                                onWheel={(e) => (e.target as HTMLInputElement).blur()}
                                                placeholder="0.00"
                                                className="w-full h-14 pl-10 pr-4 rounded-2xl bg-secondary/50 dark:bg-white/[0.03] border border-transparent focus:border-scube-primary/50 focus:ring-4 focus:ring-scube-primary/10 font-mono font-bold text-lg outline-none transition-all"
                                                min="0"
                                                step="0.01"
                                                required
                                            />
                                        </div>
                                    </div>

                                    {/* Revenue Stream / Category */}
                                    <div id={`category-${entry.id}`} className="md:col-span-2 transition-all">
                                        <CustomSelect
                                            label="Income Category"
                                            options={categories
                                                .filter(c => !entry.flat || c.subCategoryName === entry.flat || !c.categoryName.toLowerCase().includes("revenue"))
                                                .map(c => ({ id: c.id, name: `${c.categoryName} - ${c.subCategoryName}` }))
                                            }
                                            value={entry.categoryId}
                                            onChange={(val: string) => updateEntry(entry.id, "categoryId", val)}
                                            placeholder={entry.flat ? "Category automatically selected" : "Select Category"}
                                        />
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
                                        placeholder="Add payment notes or breakdown..."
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
                    id="bank-section"
                >
                    <h2 className="text-lg font-bold text-foreground uppercase tracking-wider mb-8 flex items-center gap-3">
                        <Landmark className="text-scube-primary" size={20} />
                        Deposit Details (Bank Info)
                    </h2>

                    <BankAutocomplete
                        value={bankDetails}
                        onChange={setBankDetails}
                    >
                        {/* Transaction Ref */}
                        <div id="ref-field" className="space-y-2 transition-all">
                            <label className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground/70 uppercase tracking-widest font-sans ml-1">
                                <CreditCard size={12} />
                                Cheque Number / Transaction ID<span className="text-red-500 ml-0.5">*</span>
                            </label>
                            <input
                                type="text"
                                value={transactionRef}
                                onChange={(e) => setTransactionRef(e.target.value)}
                                placeholder="Ref (e.g. Cheque/TXN)"
                                className="w-full h-12 px-4 rounded-xl bg-background border border-border focus:border-scube-primary/50 focus:ring-2 focus:ring-scube-primary/10 text-sm font-semibold outline-none transition-all"
                                required
                            />
                        </div>
                    </BankAutocomplete>

                    {/* Total Amount Display */}
                    <div className="mt-8 p-6 rounded-2xl bg-gradient-to-r from-scube-primary/10 to-scube-secondary/10 border border-scube-primary/20">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
                                Total Income Amount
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
                                Save Income details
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
