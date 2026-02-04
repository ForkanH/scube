"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
    LayoutDashboard,
    FileText,
    Wallet,
    Building2,
    Users,
    Settings,
    LogOut,
    ChevronRight,
    Landmark,
    BarChart3,
    UserCircle,
    ClipboardCheck,
    X,
    PanelLeftClose,
    PanelLeftOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import ThemeToggle from "./ThemeToggle";
import PremiumTooltip from "./PremiumTooltip";

interface NavItem {
    label: string;
    href: string;
    icon: React.ElementType;
    roles: string[];
    section: string;
}

const navItems: NavItem[] = [
    {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        roles: ["SUPER_ADMIN", "DIRECTOR", "ADMIN", "EMPLOYEE", "CLIENT"],
        section: "Overview",
    },
    {
        label: "Requisitions",
        href: "/dashboard/requisitions",
        icon: FileText,
        roles: ["SUPER_ADMIN", "ADMIN", "EMPLOYEE"],
        section: "Finance Hub",
    },
    {
        label: "Revenue",
        href: "/dashboard/revenue",
        icon: Wallet,
        roles: ["SUPER_ADMIN", "ADMIN", "EMPLOYEE"],
        section: "Finance Hub",
    },
    {
        label: "Banks",
        href: "/dashboard/banks",
        icon: Landmark,
        roles: ["SUPER_ADMIN", "DIRECTOR", "ADMIN"],
        section: "Finance Hub",
    },
    {
        label: "Vouchers",
        href: "/dashboard/vouchers",
        icon: FileText,
        roles: ["SUPER_ADMIN"],
        section: "Finance Hub",
    },
    {
        label: "Pending Approvals",
        href: "/dashboard/pending",
        icon: ClipboardCheck,
        roles: ["SUPER_ADMIN", "DIRECTOR", "ADMIN"],
        section: "Operations",
    },
    {
        label: "Projects",
        href: "/dashboard/projects",
        icon: Building2,
        roles: ["SUPER_ADMIN", "DIRECTOR", "ADMIN", "EMPLOYEE", "CLIENT"],
        section: "Operations",
    },
    {
        label: "Reports",
        href: "/dashboard/reports",
        icon: BarChart3,
        roles: ["SUPER_ADMIN", "DIRECTOR", "ADMIN"],
        section: "Operations",
    },
    {
        label: "Users",
        href: "/dashboard/users",
        icon: Users,
        roles: ["SUPER_ADMIN"],
        section: "Control",
    },
    {
        label: "Settings",
        href: "/dashboard/settings",
        icon: Settings,
        roles: ["SUPER_ADMIN", "DIRECTOR", "ADMIN", "EMPLOYEE", "CLIENT"],
        section: "Control",
    },
];

interface SidebarProps {
    user: {
        name: string;
        email: string;
        role: string;
    };
    isMobile?: boolean;
    isCollapsed?: boolean;
    onToggleCollapse?: () => void;
    onClose?: () => void;
}

export default function Sidebar({ user, isMobile, isCollapsed, onToggleCollapse, onClose }: SidebarProps) {
    const pathname = usePathname();
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

    const filteredNavItems = navItems.filter((item) =>
        item.roles.includes(user.role)
    );

    // Group items by section
    const sections = Array.from(new Set(filteredNavItems.map(item => item.section)));

    const handleLogout = async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        window.location.href = "/login";
    };

    return (
        <aside
            className={cn(
                "h-full w-full bg-white dark:bg-[#050505] border-r border-border dark:border-white/5 flex flex-col overflow-hidden transition-all duration-500 shadow-2xl dark:shadow-none",
                isCollapsed ? "items-center" : ""
            )}
        >
            {/* Minimalist Header */}
            <div className={cn(
                "flex items-center shrink-0 transition-all duration-500",
                isCollapsed ? "p-4 h-24 flex-col justify-center gap-4" : "p-8 pb-6 justify-between h-24"
            )}>
                <Link href="/dashboard" className="flex items-center gap-4 group">
                    <div className="relative shrink-0">
                        <img
                            src="/Logo/Scube icon.png"
                            alt="S CUBE Insiders"
                            className="h-9 w-9 relative z-10 transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-scube-primary/20 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    {!isCollapsed && (
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            className="min-w-0"
                        >
                            <h1 className="text-xl font-display font-black tracking-brand text-foreground dark:text-white truncate leading-none">
                                S CUBE <span className="text-scube-primary">Insiders</span>
                            </h1>
                            <p className="text-[7px] text-scube-primary/60 dark:text-scube-primary/40 uppercase tracking-widest-plus font-bold mt-1.5 ml-0.5">
                                Excellence Defined
                            </p>
                        </motion.div>
                    )}
                </Link>

                {/* Integration Toggle */}
                {!isMobile && !isCollapsed && (
                    <button
                        onClick={onToggleCollapse}
                        className="p-2.5 bg-secondary/30 dark:bg-white/[0.02] hover:bg-scube-primary/10 rounded-2xl text-muted-foreground/40 hover:text-scube-primary transition-all active:scale-90"
                        aria-label="Collapse Sidebar"
                    >
                        <PanelLeftClose size={18} />
                    </button>
                )}
            </div>

            {/* Desktop Toggle (when collapsed) */}
            {!isMobile && isCollapsed && (
                <button
                    onClick={onToggleCollapse}
                    className="p-3 mb-6 bg-secondary/50 dark:bg-white/[0.03] hover:bg-scube-primary/20 rounded-2xl text-scube-primary transition-all active:scale-90 shadow-xl shadow-scube-primary/5"
                    aria-label="Expand Sidebar"
                >
                    <PanelLeftOpen size={20} />
                </button>
            )}

            {/* Navigation */}
            <nav className={cn(
                "flex-1 overflow-y-auto scrollbar-hide w-full py-4",
                isCollapsed ? "px-2" : "px-4"
            )}>
                <div className="space-y-8">
                    {sections.map((sectionName) => (
                        <div key={sectionName} className="space-y-2">
                            {/* Section Header */}
                            <AnimatePresence mode="wait">
                                {!isCollapsed ? (
                                    <motion.p
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -10 }}
                                        className="px-5 text-[9px] font-black text-scube-primary/40 uppercase tracking-[0.3em] mb-3"
                                    >
                                        {sectionName}
                                    </motion.p>
                                ) : (
                                    <div className="h-px w-8 bg-border dark:bg-white/5 mx-auto mb-4 opacity-50" />
                                )}
                            </AnimatePresence>

                            <ul className="space-y-1 w-full">
                                {filteredNavItems
                                    .filter(item => item.section === sectionName)
                                    .map((item, idx) => {
                                        const isActive = pathname === item.href;
                                        return (
                                            <li key={item.href} className="w-full relative px-1 group">
                                                <PremiumTooltip
                                                    content={item.label}
                                                    className="w-full"
                                                    position="right"
                                                    isVisible={isCollapsed && !isUserMenuOpen}
                                                >
                                                    <Link
                                                        href={item.href}
                                                        className={cn(
                                                            "flex items-center rounded-2xl transition-all duration-500 group/navItem relative overflow-hidden w-full",
                                                            isCollapsed ? "justify-center h-12 w-12 mx-auto" : "gap-4 px-5 h-12",
                                                            isActive
                                                                ? "text-foreground dark:text-white"
                                                                : "text-muted-foreground/50 dark:text-white/30 hover:text-foreground dark:hover:text-white"
                                                        )}
                                                    >
                                                        {/* Floating Active Indicator (Pill Style) */}
                                                        {isActive && (
                                                            <motion.div
                                                                layoutId="navActive_Pill"
                                                                className="absolute inset-0 bg-secondary dark:bg-white/[0.05] rounded-2xl border border-scube-primary/30 dark:border-scube-primary/20 -z-10 shadow-lg shadow-scube-primary/5"
                                                                transition={{ type: "spring", stiffness: 350, damping: 30 }}
                                                            />
                                                        )}

                                                        <item.icon
                                                            size={18}
                                                            className={cn(
                                                                "transition-all duration-500 shrink-0 z-10",
                                                                isActive ? "text-scube-primary scale-110" : "group-hover:text-scube-primary group-hover:scale-110"
                                                            )}
                                                        />

                                                        {!isCollapsed && (
                                                            <motion.div
                                                                initial={{ opacity: 0, x: -5 }}
                                                                animate={{ opacity: 1, x: 0 }}
                                                                transition={{ delay: idx * 0.05 }}
                                                                className="flex-1 flex items-center justify-between min-w-0 z-10"
                                                            >
                                                                <span className="font-display font-black text-[11px] uppercase tracking-wider truncate">
                                                                    {item.label}
                                                                </span>
                                                                {isActive && (
                                                                    <motion.div
                                                                        initial={{ scale: 0 }}
                                                                        animate={{ scale: 1 }}
                                                                        className="w-1.5 h-1.5 rounded-full bg-scube-primary shadow-lg shadow-scube-primary/50"
                                                                    />
                                                                )}
                                                            </motion.div>
                                                        )}
                                                    </Link>
                                                </PremiumTooltip>
                                            </li>
                                        );
                                    })}
                            </ul>
                        </div>
                    ))}
                </div>
            </nav>

            {/* Bottom Section */}
            <div className={cn(
                "border-t border-border dark:border-white/5 shrink-0 w-full transition-all duration-500 bg-white/50 dark:bg-[#050505]/50 backdrop-blur-md",
                isCollapsed ? "p-2" : "p-4"
            )}>
                {/* Advanced User Control */}
                <div className={cn(
                    "rounded-[1.5rem] bg-secondary/30 dark:bg-white/[0.02] border border-border dark:border-white/5 transition-all duration-500 relative group overflow-visible",
                    isCollapsed ? "p-1" : "p-2"
                )}>
                    <div className={cn(
                        "flex items-center transition-all duration-500",
                        isCollapsed ? "flex-col py-1 gap-1" : "gap-3"
                    )}>
                        {/* Status Pulse */}
                        {!isCollapsed && (
                            <div className="absolute top-2 right-2 w-1.5 h-1.5">
                                <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-20" />
                                <span className="absolute inset-0 rounded-full bg-emerald-500 w-1.5 h-1.5" />
                            </div>
                        )}

                        {/* Interactive Avatar */}
                        <PremiumTooltip
                            content="Account Menu"
                            position="right"
                            isVisible={isCollapsed && !isUserMenuOpen}
                        >
                            <button
                                onClick={() => isCollapsed && setIsUserMenuOpen(!isUserMenuOpen)}
                                className={cn(
                                    "w-10 h-10 shrink-0 rounded-2xl bg-scube-primary/10 flex items-center justify-center border border-scube-primary/20 transition-all duration-500 group-hover:border-scube-primary/50 relative",
                                    isCollapsed && isUserMenuOpen ? "bg-scube-primary/20 rotate-0 scale-110" : "group-hover:rotate-6"
                                )}
                            >
                                <UserCircle className="text-scube-primary" size={22} />
                                {isCollapsed && isUserMenuOpen && (
                                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-scube-primary rounded-full border-2 border-white dark:border-[#050505] animate-bounce" />
                                )}
                            </button>
                        </PremiumTooltip>

                        {!isCollapsed && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex-1 min-w-0"
                            >
                                <p className="text-[11px] font-black text-foreground dark:text-white truncate uppercase tracking-tight">{user.name}</p>
                                <p className="text-[8px] text-scube-primary uppercase tracking-[0.2em] font-black leading-none mt-1 opacity-60">
                                    {user.role.toLowerCase().replace("_", " ")}
                                </p>
                            </motion.div>
                        )}

                        {/* Dual Action Layer */}
                        <AnimatePresence mode="popLayout">
                            {(!isCollapsed || isUserMenuOpen) && (
                                <motion.div
                                    initial={isCollapsed ? { height: 0, opacity: 0, marginTop: 0 } : { opacity: 1 }}
                                    animate={isCollapsed ? { height: "auto", opacity: 1, marginTop: 4 } : { opacity: 1 }}
                                    exit={isCollapsed ? { height: 0, opacity: 0, marginTop: 0 } : { opacity: 0 }}
                                    transition={{
                                        type: "spring",
                                        stiffness: 300,
                                        damping: 30,
                                        opacity: { duration: 0.2 }
                                    }}
                                    className={cn(
                                        "flex items-center",
                                        isCollapsed ? "flex-col gap-2 w-full pt-1 overflow-hidden" : "gap-1 shrink-0 w-auto"
                                    )}
                                >
                                    <div className={cn(
                                        "transition-transform duration-300",
                                        isCollapsed ? "scale-100" : "scale-75 origin-right"
                                    )}>
                                        <ThemeToggle />
                                    </div>
                                    <PremiumTooltip
                                        content="Sign Out"
                                        position="right"
                                        variant="error"
                                        isVisible={isCollapsed && isUserMenuOpen}
                                    >
                                        <button
                                            onClick={handleLogout}
                                            className={cn(
                                                "p-2.5 rounded-xl text-muted-foreground/30 hover:text-rose-500 hover:bg-rose-500/10 transition-colors duration-300 border border-transparent active:scale-90 group",
                                                isCollapsed ? "w-full flex justify-center relative" : ""
                                            )}
                                        >
                                            <LogOut size={16} strokeWidth={2.5} />
                                        </button>
                                    </PremiumTooltip>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* Mobile Sidebar Close (Visible only on mobile header toggle) */}
            {isMobile && (
                <div className="absolute bottom-6 right-6 lg:hidden">
                    <button
                        onClick={onClose}
                        className="p-4 bg-scube-primary text-white rounded-full shadow-2xl shadow-scube-primary/40 active:scale-90 transition-transform"
                    >
                        <X size={24} />
                    </button>
                </div>
            )}
        </aside>
    );
}
