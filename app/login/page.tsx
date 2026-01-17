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
        <main className="min-h-screen flex items-center justify-center p-8 bg-[#050505] relative overflow-hidden transition-colors duration-500 font-sans">
            {/* Background decorative elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-scube-primary/5 rounded-full blur-[150px] dark:opacity-20" />
                <div className="absolute bottom-[-10%] left-[-20%] w-[50%] h-[50%] bg-scube-primary/5 rounded-full blur-[120px] dark:opacity-10" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-md relative z-10"
            >
                {/* Logo Section */}
                <div className="flex flex-col items-center mb-12">
                    <motion.div
                        whileHover={{ scale: 1.05 }}
                        className="relative p-6 bg-white/[0.02] rounded-[3rem] border border-white/5 transition-all group"
                    >
                        <Image
                            src="/Logo/Scube icon.png"
                            alt="S CUBE Insiders Logo"
                            width={80}
                            height={80}
                            className="relative z-10 w-20 h-20"
                            priority
                        />
                        <div className="absolute inset-0 bg-scube-primary/10 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                    </motion.div>
                    <h1 className="text-4xl font-display font-black text-white tracking-brand mt-10 uppercase">
                        S CUBE <span className="text-scube-primary">Insiders</span>
                    </h1>
                    <p className="text-white/30 font-bold uppercase tracking-widest text-[10px] mt-3 font-sans">
                        Construction Management Portal
                    </p>
                </div>

                {/* Login Card */}
                <div className="card shadow-2xl border-white/5 bg-white/[0.02] backdrop-blur-2xl p-10 rounded-[2.5rem]">
                    <div className="mb-12 text-center">
                        <h2 className="text-2xl font-display font-black text-white tracking-brand">Authentication</h2>
                        <p className="text-white/30 text-xs mt-2 font-bold uppercase tracking-widest">Secure Access Protocol</p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-red-500/10 border border-red-400/20 text-red-500 px-5 py-3 rounded-2xl mb-8 text-[11px] font-black uppercase tracking-widest text-center"
                        >
                            {error}
                        </motion.div>
                    )}

                    {/* Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] ml-2">
                                Email Identity
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="identity@scube.com"
                                className="input-field h-16 text-sm bg-white/[0.03] border-white/5 focus:bg-white/[0.05] text-white"
                                required
                            />
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between ml-2">
                                <label className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">
                                    Security Key
                                </label>
                            </div>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="input-field h-16 text-sm bg-white/[0.03] border-white/5 focus:bg-white/[0.05] text-white pr-14"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-white/20 hover:text-scube-primary transition-colors"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full btn-primary h-16 text-xs font-black uppercase tracking-[0.25em] mt-8 group overflow-hidden"
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <span className="flex items-center justify-center gap-3 relative z-10 transition-transform group-hover:translate-x-1">
                                    Establish Link
                                    <LogIn size={16} />
                                </span>
                            )}
                        </button>
                    </form>

                    <div className="mt-12 pt-8 border-t border-white/5 text-center">
                        <button type="button" className="text-[10px] font-black text-white/20 hover:text-scube-primary uppercase tracking-[0.2em] transition-colors">
                            Forgot Access Credentials?
                        </button>
                    </div>
                </div>

                <div className="mt-14 text-center">
                    <p className="text-white/20 text-[10px] font-bold uppercase tracking-[0.25em]">
                        &copy; {new Date().getFullYear()} S CUBE Insiders
                    </p>
                    <div className="flex items-center justify-center gap-8 mt-6">
                        <Link href="/" className="text-white/40 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 group">
                            <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Portal Entrance
                        </Link>
                    </div>
                </div>
            </motion.div>
        </main>
    );
}
