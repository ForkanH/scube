"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Building2, ChevronRight, Shield, Users, FileText, BarChart3 } from "lucide-react";

import ThemeToggle from "@/components/ThemeToggle";

export default function Home() {
    return (
        <main className="min-h-screen flex flex-col bg-background text-foreground transition-colors duration-300">
            {/* Header */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-white/70 dark:bg-black/70 backdrop-blur-md border-b border-slate-200 dark:border-white/10">
                <div className="container mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Image
                            src="/Logo/Scube icon.png"
                            alt="SCube Logo"
                            width={40}
                            height={40}
                            className="rounded-lg shadow-md"
                        />
                        <span className="text-xl font-black tracking-tight text-foreground">SCUBE <span className="text-scube-primary">ERP</span></span>
                    </div>
                    <div className="flex items-center gap-4">
                        <ThemeToggle />
                        <Link href="/login" className="btn-primary">
                            Login
                        </Link>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <section className="flex-1 flex items-center justify-center pt-32 pb-16 px-6 relative overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-scube-primary/10 rounded-full blur-[120px] dark:opacity-10" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-scube-primary/10 rounded-full blur-[120px] dark:opacity-10" />

                <div className="container mx-auto max-w-6xl relative z-10">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        {/* Left Content */}
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                        >
                            <h1 className="text-5xl lg:text-7xl font-black leading-[1.1] mb-8 tracking-tight text-foreground font-display">
                                Construction
                                <br />
                                <span className="scube-text-gradient">
                                    Management
                                </span>
                                <br />
                                Simplified
                            </h1>
                            <p className="text-muted-foreground text-xl mb-10 max-w-lg font-medium leading-relaxed italic border-l-4 border-scube-primary/30 pl-6">
                                Streamline your requisitions, revenue tracking, and project analytics
                                with SCube ERP – engineered for next-level construction excellence.
                            </p>
                            <div className="flex gap-4">
                                <Link href="/login" className="btn-primary h-14 px-8 flex items-center gap-2 text-lg font-black shadow-xl shadow-scube-primary/20">
                                    Get Started <ChevronRight size={20} />
                                </Link>
                                <Link href="#features" className="btn-outline h-14 px-8 flex items-center bg-background/50 backdrop-blur-sm text-lg font-bold border-border hover:border-scube-primary/50 transition-all">
                                    Learn More
                                </Link>
                            </div>
                        </motion.div>

                        {/* Right Content - Feature Cards */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                            className="grid grid-cols-2 gap-6"
                        >
                            {[
                                { icon: Building2, title: "Projects", desc: "Multi-project tracking" },
                                { icon: Users, title: "User Roles", desc: "Role-based security" },
                                { icon: FileText, title: "Vouchers", desc: "Automated documents" },
                                { icon: BarChart3, title: "Analytics", desc: "Visual data insights" },
                            ].map((feature, idx) => (
                                <motion.div
                                    key={idx}
                                    whileHover={{ scale: 1.05, y: -5 }}
                                    className="card bg-card backdrop-blur-md border-border group cursor-default shadow-xl hover:border-scube-primary/30 transition-all"
                                >
                                    <div className={`w-14 h-14 rounded-2xl bg-scube-primary/10 flex items-center justify-center mb-6 transition-transform group-hover:scale-110`}>
                                        <feature.icon className="text-scube-primary" size={32} />
                                    </div>
                                    <h3 className="text-xl font-bold text-foreground mb-2 font-display">{feature.title}</h3>
                                    <p className="text-muted-foreground text-sm font-medium leading-relaxed">{feature.desc}</p>
                                </motion.div>
                            ))}
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-border py-10 bg-slate-50 dark:bg-black/20">
                <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2 grayscale group hover:grayscale-0 transition-all">
                        <Image src="/Logo/Scube icon.png" alt="SCube" width={24} height={24} />
                        <span className="font-bold text-foreground">SCUBE <span className="text-scube-primary">ERP</span></span>
                    </div>
                    <p className="text-muted-foreground text-sm font-medium">
                        &copy; {new Date().getFullYear()} SCube Development. Built with excellence.
                    </p>
                    <div className="flex gap-6">
                        <a href="#" className="text-muted-foreground hover:text-scube-primary text-sm font-medium transition-colors">Privacy</a>
                        <a href="#" className="text-muted-foreground hover:text-scube-primary text-sm font-medium transition-colors">Terms</a>
                    </div>
                </div>
            </footer>
        </main>
    );
}
