"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Check, Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface Option {
    id: string;
    name: string;
}

interface CustomSelectProps {
    options: Option[];
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    label?: string;
    className?: string;
}

export default function CustomSelect({
    options,
    value,
    onChange,
    placeholder = "Select an option",
    label,
    className,
}: CustomSelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const containerRef = useRef<HTMLDivElement>(null);

    const selectedOption = options.find((opt) => opt.id === value);

    const filteredOptions = options.filter((opt) =>
        opt.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className={cn("relative space-y-2", className)} ref={containerRef}>
            {label && (
                <label className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest ml-1 font-sans">
                    {label}
                </label>
            )}

            <div
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "h-14 px-5 rounded-2xl bg-secondary/50 dark:bg-white/[0.03] border border-transparent flex items-center justify-between cursor-pointer transition-all duration-300 group",
                    isOpen ? "border-scube-primary/50 bg-background ring-4 ring-scube-primary/10" : "hover:border-white/10"
                )}
            >
                <span className={cn(
                    "text-sm font-semibold transition-colors font-sans",
                    selectedOption ? "text-foreground" : "text-muted-foreground/40"
                )}>
                    {selectedOption ? selectedOption.name : placeholder}
                </span>
                <ChevronDown
                    size={18}
                    className={cn(
                        "text-muted-foreground/40 transition-transform duration-300 group-hover:text-scube-primary",
                        isOpen && "rotate-180 text-scube-primary"
                    )}
                />
            </div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="absolute z-[100] left-0 right-0 mt-2 p-2 bg-white dark:bg-[#0A0A0A] border border-border dark:border-white/10 rounded-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] dark:shadow-2xl backdrop-blur-xl overflow-hidden"
                    >
                        {/* Search */}
                        <div className="relative mb-2">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/40" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search..."
                                className="w-full h-10 pl-9 pr-4 bg-secondary/70 dark:bg-white/[0.02] border-none rounded-xl text-xs focus:ring-1 focus:ring-scube-primary/30 outline-none transition-all"
                                onClick={(e) => e.stopPropagation()}
                            />
                        </div>

                        <div className="max-h-[240px] overflow-y-auto scrollbar-hide space-y-1">
                            {filteredOptions.length > 0 ? (
                                filteredOptions.map((option) => (
                                    <div
                                        key={option.id}
                                        onClick={() => {
                                            onChange(option.id);
                                            setIsOpen(false);
                                            setSearchQuery("");
                                        }}
                                        className={cn(
                                            "flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200 group",
                                            value === option.id
                                                ? "bg-scube-primary/10 text-scube-primary"
                                                : "text-muted-foreground hover:bg-secondary dark:hover:bg-white/[0.05] hover:text-foreground"
                                        )}
                                    >
                                        <span className="text-sm font-medium">{option.name}</span>
                                        {value === option.id && (
                                            <motion.div
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                            >
                                                <Check size={14} className="text-scube-primary" />
                                            </motion.div>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="py-8 text-center text-xs text-muted-foreground/40 uppercase tracking-widest font-bold">
                                    No results found
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
