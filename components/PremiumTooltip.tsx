"use client";

import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface PremiumTooltipProps {
    children: React.ReactNode;
    content: string;
    className?: string;
    variant?: "default" | "error" | "success" | "warning";
    position?: "top" | "bottom" | "left" | "right";
    delay?: number;
    isVisible?: boolean;
}

export default function PremiumTooltip({
    children,
    content,
    className,
    variant = "default",
    position = "right",
    delay = 0,
    isVisible: isVisibleOverride,
}: PremiumTooltipProps) {
    const [isVisibleState, setIsVisibleState] = useState(false);
    const isVisible = isVisibleOverride !== undefined ? (isVisibleOverride && isVisibleState) : isVisibleState;
    const [coords, setCoords] = useState({ x: 0, y: 0 });
    const triggerRef = useRef<HTMLDivElement>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    const updateCoords = () => {
        if (!triggerRef.current) return;
        const rect = triggerRef.current.getBoundingClientRect();

        let x = 0;
        let y = 0;

        switch (position) {
            case "right":
                x = rect.right + 12;
                y = rect.top + rect.height / 2;
                break;
            case "left":
                x = rect.left - 12;
                y = rect.top + rect.height / 2;
                break;
            case "top":
                x = rect.left + rect.width / 2;
                y = rect.top - 12;
                break;
            case "bottom":
                x = rect.left + rect.width / 2;
                y = rect.bottom + 12;
                break;
        }

        setCoords({ x, y });
    };

    const handleMouseEnter = () => {
        updateCoords();
        setIsVisibleState(true);
    };

    const handleMouseLeave = () => {
        setIsVisibleState(false);
    };

    const variants = {
        default: "bg-[#0a0a0a]/90 dark:bg-white/[0.03] border-white/10",
        error: "bg-rose-500 dark:bg-rose-600/90 border-rose-400/20",
        success: "bg-emerald-500 dark:bg-emerald-600/90 border-emerald-400/20",
        warning: "bg-amber-500 dark:bg-amber-600/90 border-amber-400/20",
    };

    const dotVariants = {
        default: "bg-scube-primary shadow-[0_0_10px_rgba(255,165,0,0.5)]",
        error: "bg-white",
        success: "bg-white",
        warning: "bg-white",
    };

    // Animation settings based on position
    const animateSettings = {
        initial: {
            opacity: 0,
            x: position === "right" ? -10 : position === "left" ? 10 : 0,
            y: position === "bottom" ? -10 : position === "top" ? 10 : 0
        },
        animate: { opacity: 1, x: 0, y: 0 },
        exit: {
            opacity: 0,
            x: position === "right" ? -10 : position === "left" ? 10 : 0,
            y: position === "bottom" ? -10 : position === "top" ? 10 : 0
        }
    };

    return (
        <>
            <div
                ref={triggerRef}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                className={cn("inline-block", className)}
            >
                {children}
            </div>

            {mounted && createPortal(
                <AnimatePresence>
                    {isVisible && (
                        <motion.div
                            initial={animateSettings.initial}
                            animate={animateSettings.animate}
                            exit={animateSettings.exit}
                            transition={{ duration: 0.2, delay }}
                            style={{
                                position: "fixed",
                                left: coords.x,
                                top: coords.y,
                                transform: position === "top" || position === "bottom" ? "translateX(-50%) translateY(-50%)" : "translateY(-50%)",
                                transformOrigin: position === "right" ? "left" : position === "left" ? "right" : position === "top" ? "bottom" : "top",
                                pointerEvents: "none",
                                zIndex: 9999
                            }}
                            className={cn(
                                "px-4 py-2.5 rounded-2xl backdrop-blur-2xl border text-white text-[10px] font-black uppercase tracking-[0.3em] whitespace-nowrap shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex items-center gap-3",
                                variants[variant]
                            )}
                        >
                            <div className={cn(
                                "w-2 h-2 rounded-full animate-pulse",
                                dotVariants[variant]
                            )} />
                            {content}
                            {/* Backdrop glow */}
                            <div className={cn(
                                "absolute inset-0 blur-2xl -z-10 opacity-20",
                                variant === "default" ? "bg-scube-primary" : `bg-${variant === 'error' ? 'rose' : variant === 'success' ? 'emerald' : 'amber'}-500`
                            )} />
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}
        </>
    );
}
