"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Building2, ChevronRight, Shield, Users, FileText, BarChart3 } from "lucide-react";

import ThemeToggle from "@/components/ThemeToggle";

export default function Home() {
    return (
        <main className="min-h-screen flex flex-col bg-background text-foreground transition-colors duration-500 font-sans">
            {/* Header */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-background/60 backdrop-blur-xl border-b border-border">
                <div className="container mx-auto px-8 py-5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Image
                            src="/Logo/Scube icon.png"
                            alt="S CUBE Insiders Logo"
                            width={36}
                            height={36}
                            className="relative z-10"
                        />
                        <span className="text-2xl font-display font-black tracking-brand text-foreground">S CUBE <span className="text-scube-primary">Insiders</span></span>
                    </div>
                    <div className="flex items-center gap-6">
                        <ThemeToggle />
                        <Link href="/login" className="btn-primary h-12 px-8 text-sm uppercase tracking-widest font-black">
                            Login
                        </Link>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <section className="flex-1 flex items-center justify-center pt-48 pb-24 px-8 relative overflow-hidden">
                <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-scube-primary/5 rounded-full blur-[150px] dark:opacity-20" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-scube-primary/5 rounded-full blur-[150px] dark:opacity-20" />

                <div className="container mx-auto max-w-7xl relative z-10">
                    <div className="grid lg:grid-cols-2 gap-24 items-center">
                        {/* Left Content */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                        >
                            <h1 className="text-6xl lg:text-8xl font-display font-black leading-[0.9] mb-10 tracking-brand text-foreground">
                                Construction
                                <br />
                                <span className="scube-text-gradient">
                                    Simplified<span className="text-foreground">.</span>
                                </span>
                            </h1>
                            <p className="text-muted-foreground text-lg mb-12 max-w-lg font-medium leading-relaxed">
                                Streamline your requisitions, revenue tracking, and project analytics
                                with a high-performance ERP engineered for construction excellence.
                            </p>
                            <div className="flex flex-wrap gap-5">
                                <Link href="/login" className="btn-primary h-16 px-10 flex items-center gap-3 text-sm font-black uppercase tracking-[0.2em] group">
                                    Get Started <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                </Link>
                                <Link href="#features" className="btn-outline h-16 px-10 flex items-center bg-secondary/50 backdrop-blur-sm text-sm font-black uppercase tracking-widest border-border hover:border-scube-primary/30 transition-all">
                                    Explore Platform
                                </Link>
                            </div>
                        </motion.div>

                        {/* Right Content - Feature Cards */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 1.2, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                            className="grid grid-cols-2 gap-6"
                        >
                            {[
                                { icon: Building2, title: "Projects", desc: "Multi-project tracking", bg: "bg-scube-primary/5", color: "text-scube-primary" },
                                { icon: Users, title: "User Roles", desc: "Role-based security", bg: "bg-blue-500/5", color: "text-blue-500" },
                                { icon: FileText, title: "Vouchers", desc: "Automated documents", bg: "bg-emerald-500/5", color: "text-emerald-500" },
                                { icon: BarChart3, title: "Analytics", desc: "Visual data insights", bg: "bg-purple-500/5", color: "text-purple-500" },
                            ].map((feature, idx) => (
                                <motion.div
                                    key={idx}
                                    whileHover={{ y: -8 }}
                                    className="card-minimal group cursor-default border border-transparent hover:border-border dark:hover:border-white/5 transition-all duration-500"
                                >
                                    <div className={`w-16 h-16 rounded-[1.5rem] ${feature.bg} ${feature.color} flex items-center justify-center mb-8 transition-all group-hover:scale-110 duration-500`}>
                                        <feature.icon size={28} />
                                    </div>
                                    <h3 className="text-xl font-display font-black text-foreground mb-3 tracking-tightest">{feature.title}</h3>
                                    <p className="text-muted-foreground text-sm font-medium leading-relaxed">{feature.desc}</p>
                                </motion.div>
                            ))}
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-border py-12">
                <div className="container mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="flex items-center gap-3 grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-500">
                        <Image src="/Logo/Scube icon.png" alt="S CUBE Insiders" width={24} height={24} />
                        <span className="font-display font-black text-lg tracking-tightest text-foreground">S CUBE <span className="text-scube-primary">Insiders</span></span>
                    </div>
                    <p className="text-muted-foreground text-xs font-bold uppercase tracking-[0.2em]">
                        &copy; {new Date().getFullYear()} S CUBE Insiders.
                    </p>
                    <div className="flex gap-8">
                        <a href="#" className="text-muted-foreground hover:text-scube-primary text-[10px] font-black uppercase tracking-widest transition-colors">Privacy</a>
                        <a href="#" className="text-muted-foreground hover:text-scube-primary text-[10px] font-black uppercase tracking-widest transition-colors">Terms</a>
                    </div>
                </div>
            </footer>
        </main>
    );
}
