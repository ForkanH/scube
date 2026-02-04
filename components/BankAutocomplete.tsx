"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Building2, CreditCard, User, X, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface Bank {
    id: string;
    accountNumber: string;
    accountName: string;
    bankName: string;
}

interface BankAutocompleteProps {
    value: {
        bankName: string;
        accountName: string;
        accountNumber: string;
    };
    onChange: (value: { bankName: string; accountName: string; accountNumber: string }) => void;
    className?: string;
    children?: React.ReactNode;
}

export default function BankAutocomplete({
    value,
    onChange,
    className,
    children,
}: BankAutocompleteProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [banks, setBanks] = useState<Bank[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isManualMode, setIsManualMode] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Debounced search
    const searchBanks = useCallback(async (query: string) => {
        if (!query.trim()) {
            setBanks([]);
            return;
        }
        setIsLoading(true);
        try {
            const res = await fetch(`/api/banks?search=${encodeURIComponent(query)}`);
            const data = await res.json();
            setBanks(data.data || []);
        } catch (error) {
            console.error("Bank search error:", error);
            setBanks([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchQuery) {
                searchBanks(searchQuery);
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery, searchBanks]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSelect = (bank: Bank) => {
        onChange({
            bankName: bank.bankName,
            accountName: bank.accountName,
            accountNumber: bank.accountNumber,
        });
        setSearchQuery("");
        setIsOpen(false);
        setIsManualMode(false);
    };

    const handleClear = () => {
        onChange({ bankName: "", accountName: "", accountNumber: "" });
        setSearchQuery("");
        setIsManualMode(false);
    };

    const handleManualEntry = () => {
        setIsManualMode(true);
        setIsOpen(false);
    };

    const hasValue = value.accountNumber || value.bankName || value.accountName;

    return (
        <div className={cn("space-y-4", className)} ref={containerRef}>
            <label className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest ml-1 font-sans">
                Payment Bank Details<span className="text-red-500 ml-0.5">*</span>
            </label>

            {!isManualMode ? (
                <>
                    {/* Search Input */}
                    <div className="relative">
                        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/40" />
                        <input
                            ref={inputRef}
                            type="text"
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setIsOpen(true);
                            }}
                            onFocus={() => setIsOpen(true)}
                            placeholder="Search by account number, name, or bank..."
                            className="w-full h-14 pl-12 pr-4 rounded-2xl bg-secondary/50 dark:bg-white/[0.03] border border-transparent focus:border-scube-primary/50 focus:ring-4 focus:ring-scube-primary/10 text-sm font-semibold outline-none transition-all"
                        />
                        {hasValue && (
                            <button
                                type="button"
                                onClick={handleClear}
                                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-white/10 transition-colors"
                            >
                                <X size={16} className="text-muted-foreground" />
                            </button>
                        )}
                    </div>

                    {/* Dropdown */}
                    <AnimatePresence>
                        {isOpen && searchQuery && (
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                transition={{ duration: 0.2, ease: "easeOut" }}
                                className="absolute z-[100] left-0 right-0 mt-2 p-2 bg-white dark:bg-[#0A0A0A] border border-border dark:border-white/10 rounded-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] dark:shadow-2xl backdrop-blur-xl overflow-hidden"
                            >
                                {isLoading ? (
                                    <div className="py-6 text-center text-xs text-muted-foreground/40 uppercase tracking-widest font-bold">
                                        Searching...
                                    </div>
                                ) : (
                                    <div className="max-h-[280px] overflow-y-auto scrollbar-hide space-y-1">
                                        {/* Manual entry option */}
                                        <div
                                            onClick={handleManualEntry}
                                            className="flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200 bg-scube-primary/5 hover:bg-scube-primary/10 text-scube-primary border border-dashed border-scube-primary/30 mb-2"
                                        >
                                            <Plus size={14} />
                                            <span className="text-sm font-medium">Enter bank details manually</span>
                                        </div>

                                        {banks.length > 0 ? (
                                            banks.map((bank) => (
                                                <div
                                                    key={bank.id}
                                                    onClick={() => handleSelect(bank)}
                                                    className="px-3 py-3 rounded-xl cursor-pointer transition-all duration-200 hover:bg-secondary dark:hover:bg-white/[0.05]"
                                                >
                                                    <div className="font-semibold text-sm text-foreground">
                                                        {bank.accountNumber} - {bank.accountName}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground mt-0.5">
                                                        {bank.bankName}
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="py-4 text-center text-xs text-muted-foreground/40 uppercase tracking-widest font-bold">
                                                No matching accounts found
                                            </div>
                                        )}
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </>
            ) : null}

            {/* Display Fields (always visible when value exists or manual mode) */}
            {(hasValue || isManualMode) && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 rounded-[2rem] bg-scube-primary/[0.03] border border-scube-primary/10 shadow-inner"
                >
                    {/* Bank Name */}
                    <div className="space-y-2">
                        <label className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground/70 uppercase tracking-widest">
                            <Building2 size={12} />
                            Bank Name<span className="text-red-500 ml-0.5">*</span>
                        </label>
                        <input
                            type="text"
                            value={value.bankName}
                            onChange={(e) => onChange({ ...value, bankName: e.target.value })}
                            placeholder="Enter bank name"
                            className="w-full h-12 px-4 rounded-xl bg-background border border-border focus:border-scube-primary/50 focus:ring-2 focus:ring-scube-primary/10 text-sm font-semibold outline-none transition-all"
                            required
                        />
                    </div>

                    {/* Account Number */}
                    <div className="space-y-2">
                        <label className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground/70 uppercase tracking-widest">
                            <CreditCard size={12} />
                            Account Number<span className="text-red-500 ml-0.5">*</span>
                        </label>
                        <input
                            type="text"
                            value={value.accountNumber}
                            onChange={(e) => onChange({ ...value, accountNumber: e.target.value })}
                            placeholder="Enter account number"
                            className="w-full h-12 px-4 rounded-xl bg-background border border-border focus:border-scube-primary/50 focus:ring-2 focus:ring-scube-primary/10 text-sm font-semibold outline-none transition-all"
                            required
                        />
                    </div>

                    {/* Account Name */}
                    <div className={cn("space-y-2", !children && "md:col-span-2")}>
                        <label className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground/70 uppercase tracking-widest">
                            <User size={12} />
                            Account Name<span className="text-red-500 ml-0.5">*</span>
                        </label>
                        <input
                            type="text"
                            value={value.accountName}
                            onChange={(e) => onChange({ ...value, accountName: e.target.value })}
                            placeholder="Enter account holder name"
                            className="w-full h-12 px-4 rounded-xl bg-background border border-border focus:border-scube-primary/50 focus:ring-2 focus:ring-scube-primary/10 text-sm font-semibold outline-none transition-all"
                            required
                        />
                    </div>

                    {/* Additional fields (e.g. Transaction ID) */}
                    {children}

                    {/* Clear button in manual mode */}
                    {isManualMode && (
                        <div className="md:col-span-2 flex justify-end">
                            <button
                                type="button"
                                onClick={handleClear}
                                className="text-[10px] text-scube-primary/60 hover:text-scube-primary transition-colors uppercase tracking-[0.2em] font-black"
                            >
                                Clear & Search Again
                            </button>
                        </div>
                    )}
                </motion.div>
            )}
        </div>
    );
}
