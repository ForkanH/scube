"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { motion } from "framer-motion";

import PremiumTooltip from "./PremiumTooltip";

export default function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();

    return (
        <PremiumTooltip content={`Switch to ${theme === "light" ? "dark" : "light"} mode`} position="top">
            <button
                onClick={toggleTheme}
                className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-border text-muted-foreground hover:text-scube-primary hover:border-scube-primary/30 transition-all duration-300 group"
            >
                <motion.div
                    initial={false}
                    animate={{
                        rotate: theme === "light" ? 0 : 360,
                        scale: [1, 1.2, 1]
                    }}
                    transition={{ duration: 0.5 }}
                >
                    {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
                </motion.div>
            </button>
        </PremiumTooltip>
    );
}
