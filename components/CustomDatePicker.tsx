"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";

interface CustomDatePickerProps {
    value: string;
    onChange: (value: string) => void;
    label?: string;
    placeholder?: string;
    className?: string;
    required?: boolean;
}

export default function CustomDatePicker({
    value,
    onChange,
    label,
    placeholder = "Select Date",
    className,
    required,
}: CustomDatePickerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const containerRef = useRef<HTMLDivElement>(null);

    // Parse value or default to today
    const selectedDate = value ? new Date(value) : null;

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

    const handlePrevMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
    };

    const handleDateSelect = (day: number) => {
        const newDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
        onChange(newDate.toISOString().split("T")[0]);
        setIsOpen(false);
    };

    const renderDays = () => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();
        const totalDays = daysInMonth(year, month);
        const startDay = firstDayOfMonth(year, month);
        const days = [];

        // Add empty slots for days before the first day of the month
        for (let i = 0; i < startDay; i++) {
            days.push(<div key={`empty-${i}`} className="h-10 w-10" />);
        }

        for (let d = 1; d <= totalDays; d++) {
            const isSelected = selectedDate &&
                selectedDate.getDate() === d &&
                selectedDate.getMonth() === month &&
                selectedDate.getFullYear() === year;

            const isToday = new Date().getDate() === d &&
                new Date().getMonth() === month &&
                new Date().getFullYear() === year;

            days.push(
                <motion.div
                    key={d}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleDateSelect(d)}
                    className={cn(
                        "h-10 w-10 flex items-center justify-center rounded-xl cursor-pointer text-sm font-bold transition-all",
                        isSelected
                            ? "bg-scube-primary text-white shadow-lg shadow-scube-primary/30"
                            : isToday
                                ? "bg-scube-primary/10 text-scube-primary"
                                : "text-muted-foreground hover:bg-secondary dark:hover:bg-white/[0.05] hover:text-foreground"
                    )}
                >
                    {d}
                </motion.div>
            );
        }
        return days;
    };

    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    return (
        <div className={cn("relative space-y-2", className)} ref={containerRef}>
            {label && (
                <label className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest ml-1 flex items-center gap-2 font-sans">
                    {label}
                    {required && <span className="text-rose-500">*</span>}
                </label>
            )}

            <div
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "h-14 px-5 rounded-2xl bg-secondary/50 dark:bg-white/[0.03] border border-transparent flex items-center justify-between cursor-pointer transition-all duration-300 group",
                    isOpen ? "border-scube-primary/50 bg-background ring-4 ring-scube-primary/10" : "hover:border-white/10"
                )}
            >
                <div className="flex items-center gap-3">
                    <CalendarIcon
                        size={18}
                        className={cn(
                            "text-muted-foreground/40 transition-colors",
                            isOpen || value ? "text-scube-primary" : "group-hover:text-scube-primary/60"
                        )}
                    />
                    <span className={cn(
                        "text-sm font-medium transition-colors",
                        value ? "text-foreground" : "text-muted-foreground/50"
                    )}>
                        {value ? formatDate(value) : placeholder}
                    </span>
                </div>
                {value && !required && (
                    <X
                        size={14}
                        className="text-muted-foreground/40 hover:text-rose-500 transition-colors"
                        onClick={(e) => {
                            e.stopPropagation();
                            onChange("");
                        }}
                    />
                )}
            </div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="absolute z-[110] left-0 mt-2 p-5 bg-white dark:bg-[#0A0A0A] border border-border dark:border-white/10 rounded-3xl shadow-[0_25px_70px_-15px_rgba(0,0,0,0.12)] dark:shadow-3xl backdrop-blur-2xl w-[320px]"
                    >
                        {/* Calendar Header */}
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black text-scube-primary uppercase tracking-brand font-display">
                                    {currentMonth.getFullYear()}
                                </span>
                                <span className="text-lg font-bold font-display text-foreground">
                                    {monthNames[currentMonth.getMonth()]}
                                </span>
                            </div>
                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={handlePrevMonth}
                                    className="p-2 hover:bg-secondary dark:hover:bg-white/5 rounded-xl text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    <ChevronLeft size={20} />
                                </button>
                                <button
                                    type="button"
                                    onClick={handleNextMonth}
                                    className="p-2 hover:bg-secondary dark:hover:bg-white/5 rounded-xl text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    <ChevronRight size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Weekdays */}
                        <div className="grid grid-cols-7 gap-1 mb-2">
                            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                                <div key={day} className="h-10 w-10 flex items-center justify-center text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest">
                                    {day}
                                </div>
                            ))}
                        </div>

                        {/* Days Grid */}
                        <div className="grid grid-cols-7 gap-1">
                            {renderDays()}
                        </div>

                        {/* Footer Buttons */}
                        <div className="mt-6 pt-4 border-t border-border dark:border-white/5 flex items-center justify-between">
                            <button
                                type="button"
                                onClick={() => {
                                    const today = new Date();
                                    onChange(today.toISOString().split("T")[0]);
                                    setIsOpen(false);
                                }}
                                className="text-[10px] font-black text-scube-primary uppercase tracking-widest hover:opacity-70 transition-opacity"
                            >
                                Today
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest hover:text-foreground transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
