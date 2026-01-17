"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [session, setSession] = useState<any>(null);
    const pathname = usePathname();
    const router = useRouter();

    useEffect(() => {
        // Load initial collapse state from localStorage if available
        const savedState = localStorage.getItem("sidebar-collapsed");
        if (savedState !== null) {
            setIsSidebarCollapsed(savedState === "true");
        }
    }, []);

    const toggleSidebarCollapse = () => {
        const newState = !isSidebarCollapsed;
        setIsSidebarCollapsed(newState);
        localStorage.setItem("sidebar-collapsed", String(newState));
    };

    useEffect(() => {
        fetch("/api/auth/me")
            .then((res) => res.json())
            .then((data) => {
                if (!data.user) {
                    router.push("/login");
                } else {
                    setSession(data.user);
                }
            })
            .catch(() => router.push("/login"));
    }, [router]);

    // Close mobile menu on route change
    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [pathname]);

    if (!session) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="h-12 w-12 border-4 border-scube-primary border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground flex overflow-hidden font-sans">
            {/* Desktop Sidebar (Persistent) */}
            <aside
                className={cn(
                    "hidden lg:flex flex-col fixed inset-y-0 left-0 z-40 transition-all duration-300 ease-in-out",
                    isSidebarCollapsed ? "w-20" : "w-72"
                )}
            >
                <Sidebar
                    user={session}
                    isMobile={false}
                    isCollapsed={isSidebarCollapsed}
                    onToggleCollapse={toggleSidebarCollapse}
                />
            </aside>

            <div className="flex-1 flex flex-col min-w-0">
                {/* Mobile Header */}
                <header className="fixed top-0 left-0 right-0 h-20 bg-background/80 backdrop-blur-xl border-b border-border z-50 flex lg:hidden items-center justify-between px-8">
                    <div className="flex items-center gap-4">
                        <img src="/Logo/Scube icon.png" alt="Logo" className="h-9 w-9" />
                        <h1 className="font-display font-black text-xl tracking-tighter">
                            S CUBE <span className="text-scube-primary">Insiders</span>
                        </h1>
                    </div>
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="p-3 bg-secondary/80 hover:bg-secondary rounded-2xl transition-all active:scale-95 text-scube-primary relative z-[100]"
                        aria-label="Toggle Menu"
                    >
                        {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>
                </header>

                {/* Mobile Sidebar (Drawer Overlay) */}
                <AnimatePresence>
                    {isMobileMenuOpen && (
                        <div className="fixed inset-0 z-[70] lg:hidden">
                            {/* Backdrop */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="absolute inset-0 bg-black/60 backdrop-blur-xl"
                            />
                            {/* Drawer Content */}
                            <motion.div
                                initial={{ x: "-100%" }}
                                animate={{ x: 0 }}
                                exit={{ x: "-100%" }}
                                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                                className="absolute inset-y-0 left-0 w-80 shadow-2xl"
                            >
                                <Sidebar
                                    user={session}
                                    isMobile={true}
                                    onClose={() => setIsMobileMenuOpen(false)}
                                />
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* Main Content Area */}
                <main className={cn(
                    "flex-1 transition-all duration-300 ease-in-out min-h-screen",
                    isSidebarCollapsed ? "lg:pl-20" : "lg:pl-72",
                    "pt-24 lg:pt-0"
                )}>
                    <div className="p-6 md:p-12 lg:p-16 max-w-[1600px] mx-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, ease: "easeOut" }}
                        >
                            {children}
                        </motion.div>
                    </div>
                </main>
            </div>
        </div>
    );
}
