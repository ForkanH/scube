"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Eye, EyeOff, LogIn, ArrowLeft } from "lucide-react";

export default function LoginPage() {
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Login failed");
                return;
            }

            // Redirect based on role
            window.location.href = "/dashboard";
        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="min-h-screen flex items-center justify-center p-6 bg-background relative overflow-hidden transition-colors duration-300">
            {/* Background decorative elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-scube-primary/5 rounded-full blur-[140px] dark:opacity-20" />
                <div className="absolute bottom-[-10%] left-[-20%] w-[50%] h-[50%] bg-scube-primary/10 rounded-full blur-[120px] dark:opacity-10" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="w-full max-w-md relative z-10"
            >
                {/* Logo */}
                <div className="flex flex-col items-center mb-10">
                    <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="p-5 bg-card rounded-[2.5rem] shadow-2xl border border-border group transition-all hover:border-scube-primary/30"
                    >
                        <Image
                            src="/Logo/Scube icon.png"
                            alt="SCube Logo"
                            width={120}
                            height={120}
                            className="rounded-2xl transition-transform group-hover:scale-110"
                            priority
                        />
                    </motion.div>
                    <h1 className="text-4xl font-bold text-foreground tracking-tight mt-8 font-display">SCUBE <span className="text-scube-primary">ERP</span></h1>
                    <p className="text-muted-foreground font-black uppercase tracking-[0.2em] text-[10px] mt-2 opacity-60">Enterprise Development Management</p>
                </div>

                {/* Login Card */}
                <div className="card shadow-2xl border-border/50 backdrop-blur-xl bg-card/80 p-10">
                    <div className="mb-10 text-center">
                        <h2 className="text-2xl font-bold text-foreground font-display">Welcome Back</h2>
                        <p className="text-muted-foreground text-sm mt-2 font-medium">Please sign in to access your dashboard</p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-xl mb-8 text-xs font-bold uppercase tracking-wide text-center"
                        >
                            {error}
                        </motion.div>
                    )}

                    {/* Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">
                                Email Address
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="name@scube.com"
                                className="input-field h-14 text-base"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between ml-1">
                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                                    Password
                                </label>
                                <button type="button" className="text-[10px] font-black text-scube-primary/60 hover:text-scube-primary uppercase tracking-widest transition-colors">
                                    Forgot?
                                </button>
                            </div>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="input-field h-14 text-base pr-14"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-scube-primary transition-colors"
                                >
                                    {showPassword ? <EyeOff size={22} strokeWidth={1.5} /> : <Eye size={22} strokeWidth={1.5} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full btn-primary h-14 text-base font-black shadow-xl shadow-scube-primary/20 uppercase tracking-[0.1em] mt-6"
                        >
                            {isLoading ? (
                                <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <span className="flex items-center justify-center gap-3">
                                    <LogIn size={20} />
                                    Account Login
                                </span>
                            )}
                        </button>
                    </form>

                    {/* Footer / Demo Info */}
                    <div className="mt-10 pt-8 border-t border-border flex flex-col items-center gap-4">
                        <div className="px-5 py-2.5 rounded-full bg-scube-primary/5 border border-scube-primary/10">
                            <p className="text-[10px] text-scube-primary font-black tracking-[0.2em] uppercase">
                                System Security Enabled
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-12 text-center">
                    <p className="text-muted-foreground text-xs font-medium tracking-wide">
                        &copy; {new Date().getFullYear()} SCube Development. Built with Excellence.
                    </p>
                    <div className="flex items-center justify-center gap-6 mt-4">
                        <Link href="/" className="text-muted-foreground/60 hover:text-scube-primary text-[10px] font-black uppercase tracking-widest transition-colors flex items-center gap-1">
                            <ArrowLeft size={12} /> Back to Site
                        </Link>
                    </div>
                </div>
            </motion.div>
        </main>
    );
}
