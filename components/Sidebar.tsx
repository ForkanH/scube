"use client";

import Link from "next/link";
import Image from "next/image";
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
} from "lucide-react";
import { cn } from "@/lib/utils";
import ThemeToggle from "./ThemeToggle";

interface NavItem {
    label: string;
    href: string;
    icon: React.ElementType;
    roles: string[];
}

const navItems: NavItem[] = [
    {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        roles: ["SUPER_ADMIN", "DIRECTOR", "ADMIN", "EMPLOYEE", "CLIENT"],
    },
    {
        label: "Requisitions",
        href: "/dashboard/requisitions",
        icon: FileText,
        roles: ["SUPER_ADMIN", "ADMIN", "EMPLOYEE"],
    },
    {
        label: "Revenue",
        href: "/dashboard/revenue",
        icon: Wallet,
        roles: ["SUPER_ADMIN", "ADMIN", "EMPLOYEE"],
    },
    {
        label: "Pending Approvals",
        href: "/dashboard/pending",
        icon: ClipboardCheck,
        roles: ["SUPER_ADMIN", "DIRECTOR", "ADMIN"],
    },
    {
        label: "Projects",
        href: "/dashboard/projects",
        icon: Building2,
        roles: ["SUPER_ADMIN", "DIRECTOR", "ADMIN", "EMPLOYEE", "CLIENT"],
    },
    {
        label: "Banks",
        href: "/dashboard/banks",
        icon: Landmark,
        roles: ["SUPER_ADMIN", "DIRECTOR", "ADMIN"],
    },
    {
        label: "Users",
        href: "/dashboard/users",
        icon: Users,
        roles: ["SUPER_ADMIN"],
    },
    {
        label: "Reports",
        href: "/dashboard/reports",
        icon: BarChart3,
        roles: ["SUPER_ADMIN", "DIRECTOR", "ADMIN"],
    },
    {
        label: "Settings",
        href: "/dashboard/settings",
        icon: Settings,
        roles: ["SUPER_ADMIN", "DIRECTOR", "ADMIN", "EMPLOYEE", "CLIENT"],
    },
];

interface SidebarProps {
    user: {
        name: string;
        email: string;
        role: string;
    };
    isMobile?: boolean;
    onClose?: () => void;
}

export default function Sidebar({ user, isMobile, onClose }: SidebarProps) {
    const pathname = usePathname();

    const filteredNavItems = navItems.filter((item) =>
        item.roles.includes(user.role)
    );

    const handleLogout = async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        window.location.href = "/login";
    };

    const sidebarContent = (
        <motion.aside
            initial={isMobile ? { x: -300 } : { x: 0 }}
            animate={{ x: 0 }}
            exit={isMobile ? { x: -300 } : undefined}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className={cn(
                "fixed left-0 top-0 h-full w-64 bg-[#121212] border-r border-[#333333] flex flex-col z-[60] shadow-2xl shadow-black/50",
                !isMobile && "z-40"
            )}
        >
            {/* Logo */}
            <div className="p-6 border-b border-[#333333] flex items-center justify-between">
                <Link href="/dashboard" className="flex items-center gap-3">
                    <Image
                        src="/Logo/Scube icon.png"
                        alt="SCube"
                        width={40}
                        height={40}
                        className="rounded-lg shadow-lg"
                    />
                    <div>
                        <h1 className="text-lg font-bold text-[#E0E0E0] font-display">SCUBE <span className="text-scube-primary uppercase">ERP</span></h1>
                        <p className="text-[10px] text-scube-primary/60 uppercase tracking-widest font-black">Development</p>
                    </div>
                </Link>
                {isMobile && (
                    <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-lg text-muted-foreground lg:hidden">
                        <X size={20} />
                    </button>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 overflow-y-auto custom-scrollbar">
                <ul className="space-y-1">
                    {filteredNavItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    onClick={isMobile ? onClose : undefined}
                                    className={cn(
                                        "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group text-sm",
                                        isActive
                                            ? "bg-scube-primary text-white shadow-lg shadow-scube-primary/20"
                                            : "text-[#888888] hover:text-[#E0E0E0] hover:bg-white/5"
                                    )}
                                >
                                    <item.icon size={18} />
                                    <span className="flex-1 font-bold uppercase tracking-wider text-[11px]">{item.label}</span>
                                    {isActive && (
                                        <motion.div
                                            layoutId="activeIndicator"
                                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                        >
                                            <ChevronRight size={14} />
                                        </motion.div>
                                    )}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {/* Bottom Section */}
            <div className="p-4 space-y-4 border-t border-[#333333]">
                <div className="px-2">
                    <ThemeToggle />
                </div>

                {/* User Section */}
                <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-scube-primary/10 flex items-center justify-center border border-scube-primary/30">
                            <UserCircle className="text-scube-primary" size={20} />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-[#E0E0E0] truncate">{user.name}</p>
                            <p className="text-[9px] text-scube-primary/70 uppercase tracking-tighter font-black">
                                {user.role.toLowerCase().replace("_", " ")}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-[#888888] hover:text-red-400 hover:bg-red-400/10 transition-all duration-200 border border-transparent hover:border-red-400/20"
                    >
                        <LogOut size={14} />
                        <span>Sign Out</span>
                    </button>
                </div>
            </div>
        </motion.aside>
    );

    return isMobile ? (
        <AnimatePresence>
            {sidebarContent}
        </AnimatePresence>
    ) : sidebarContent;
}
