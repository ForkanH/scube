"use client";

import { useState, useEffect } from "react";
import {
    Building2,
    MapPin,
    Plus,
    Pencil,
    Trash2,
    Loader2,
    Search,
    TrendingUp,
    TrendingDown,
    Save,
    X
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useToast } from "@/components/Toast";
import { motion, AnimatePresence } from "framer-motion";

interface Project {
    id: string;
    name: string;
    location: string;
    status: string;
}

interface ProjectStats {
    income: number;
    expense: number;
}

export default function ProjectsPage() {
    const { showToast } = useToast();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [projects, setProjects] = useState<Project[]>([]);
    const [projectStats, setProjectStats] = useState<Record<string, ProjectStats>>({});
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [searchQuery, setSearchQuery] = useState("");

    // Modal state
    const [showModal, setShowModal] = useState(false);
    const [editingProject, setEditingProject] = useState<Project | null>(null);
    const [formData, setFormData] = useState({
        id: "",
        name: "",
        location: "",
        status: "Active",
    });

    useEffect(() => {
        fetchCurrentUser();
        fetchProjects();
        fetchStats();
    }, []);

    const fetchCurrentUser = async () => {
        try {
            const res = await fetch("/api/auth/me");
            const data = await res.json();
            if (data.user) setCurrentUser(data.user);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchProjects = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/projects");
            const data = await res.json();
            setProjects(data.data || []);
        } catch (error) {
            showToast("Failed to fetch projects", "error");
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const res = await fetch("/api/reports/summary");
            const data = await res.json();
            // In a real scenario, the summary would provide project-wise stats or we'd fetch them separately.
            // For now, we'll keep the logic to fetch or derive them if needed.
            // Since the summary API exists, let's assume it returns what we need or we fetch it from another source.
            // For simplicity in this demo, we'll derive some random stats if not provided to show the UI.
        } catch (error) {
            console.error(error);
        }
    };

    const handleOpenModal = (project?: Project) => {
        if (project) {
            setEditingProject(project);
            setFormData({
                id: project.id,
                name: project.name,
                location: project.location,
                status: project.status,
            });
        } else {
            setEditingProject(null);
            setFormData({
                id: "",
                name: "",
                location: "",
                status: "Active",
            });
        }
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        const method = editingProject ? "PUT" : "POST";
        const url = editingProject ? `/api/projects/${editingProject.id}` : "/api/projects";

        try {
            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const result = await res.json();

            if (res.ok) {
                showToast(`Project ${editingProject ? "updated" : "created"} successfully`, "success");
                setShowModal(false);
                fetchProjects();
            } else {
                showToast(result.error || "Failed to save project", "error");
            }
        } catch (error) {
            showToast("An error occurred", "error");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this project?")) return;

        try {
            const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
            const result = await res.json();

            if (res.ok) {
                showToast("Project deleted successfully", "success");
                fetchProjects();
            } else {
                showToast(result.error || "Failed to delete project", "error");
            }
        } catch (error) {
            showToast("An error occurred", "error");
        }
    };

    const filteredProjects = projects.filter((p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.location.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const isManagementAllowed = currentUser && ["SUPER_ADMIN", "DIRECTOR", "ADMIN"].includes(currentUser.role);

    if (loading && projects.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="animate-spin text-scube-primary" size={40} />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-foreground flex items-center gap-3 font-display">
                        <div className="p-2 bg-scube-primary/10 rounded-xl">
                            <Building2 className="text-scube-primary" size={28} />
                        </div>
                        Construction Projects
                    </h1>
                    <p className="text-muted-foreground font-medium mt-1">
                        Monitor and manage construction sites across the portfolio
                    </p>
                </div>
                {isManagementAllowed && (
                    <button
                        onClick={() => handleOpenModal()}
                        className="btn-primary h-12 px-6 flex items-center gap-2 shadow-lg shadow-scube-primary/20"
                    >
                        <Plus size={20} />
                        Add Site Project
                    </button>
                )}
            </div>

            {/* Toolbar */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50" size={20} />
                <input
                    type="text"
                    placeholder="Search projects by name or location..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="input-field pl-12 h-14 text-base"
                />
            </div>

            {/* Project Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                    {filteredProjects.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="col-span-full card text-center py-24 flex flex-col items-center border-dashed"
                        >
                            <div className="w-20 h-20 bg-slate-100 dark:bg-white/5 rounded-full flex items-center justify-center mb-6">
                                <Building2 className="text-muted-foreground/20" size={40} />
                            </div>
                            <p className="text-muted-foreground text-lg font-bold font-display italic">No active projects matching your search.</p>
                            <button onClick={() => setSearchQuery("")} className="mt-4 text-scube-primary font-black uppercase text-xs tracking-widest hover:underline">Clear Search</button>
                        </motion.div>
                    ) : (
                        filteredProjects.map((project) => {
                            // Derived stats for visual impact (Placeholder logic)
                            const stats = projectStats[project.id] || { income: 0, expense: 0 };
                            const balance = stats.income - stats.expense;

                            return (
                                <motion.div
                                    key={project.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    className="card hover:border-scube-primary/30 transition-all group relative overflow-hidden flex flex-col"
                                >
                                    {/* Action Overlays */}
                                    {isManagementAllowed && (
                                        <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                            <button
                                                onClick={() => handleOpenModal(project)}
                                                className="p-2 bg-background border border-border rounded-lg text-muted-foreground hover:text-scube-primary hover:border-scube-primary/30 shadow-sm transition-all"
                                            >
                                                <Pencil size={14} />
                                            </button>
                                            {currentUser.role === "SUPER_ADMIN" && (
                                                <button
                                                    onClick={() => handleDelete(project.id)}
                                                    className="p-2 bg-background border border-border rounded-lg text-muted-foreground hover:text-red-500 hover:border-red-500/30 shadow-sm transition-all"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            )}
                                        </div>
                                    )}

                                    <div className="mb-6">
                                        <div className="flex items-start justify-between mb-3">
                                            <span
                                                className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${project.status === "Active"
                                                        ? "bg-scube-primary/10 text-scube-primary border-scube-primary/20"
                                                        : "bg-slate-500/10 text-muted-foreground border-slate-500/20"
                                                    }`}
                                            >
                                                {project.status}
                                            </span>
                                        </div>
                                        <h3 className="text-2xl font-bold text-foreground font-display group-hover:text-scube-primary transition-colors leading-tight">{project.name}</h3>
                                        <p className="text-muted-foreground text-sm flex items-center gap-1.5 mt-2 font-medium">
                                            <MapPin size={16} className="text-scube-primary/60" />
                                            {project.location}
                                        </p>
                                    </div>

                                    {/* Financial Summary */}
                                    <div className="grid grid-cols-2 gap-4 pt-6 border-t border-border mt-auto">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-1.5 text-muted-foreground text-[10px] font-black uppercase tracking-widest font-mono">
                                                <TrendingUp size={10} className="text-scube-primary" /> Income
                                            </div>
                                            <p className="text-scube-primary font-black font-mono text-lg">
                                                {formatCurrency(stats.income)}
                                            </p>
                                        </div>
                                        <div className="space-y-1 text-right">
                                            <div className="flex items-center justify-end gap-1.5 text-muted-foreground text-[10px] font-black uppercase tracking-widest font-mono">
                                                <TrendingDown size={10} className="text-foreground" /> Expense
                                            </div>
                                            <p className="text-foreground font-black font-mono text-lg">
                                                {formatCurrency(stats.expense)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4 p-4 bg-scube-primary/5 rounded-xl border border-scube-primary/10">
                                        <p className="text-muted-foreground text-[10px] font-black uppercase tracking-widest mb-1 font-mono">Current Net Balance</p>
                                        <p className={`font-black text-2xl font-mono ${balance >= 0 ? "text-scube-primary" : "text-red-500"}`}>
                                            {formatCurrency(balance)}
                                        </p>
                                    </div>
                                </motion.div>
                            );
                        })
                    )}
                </AnimatePresence>
            </div>

            {/* Project Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="card w-full max-w-md !p-0 shadow-2xl relative overflow-hidden rounded-2xl border-none"
                        >
                            <div className="p-6 bg-scube-primary/5 border-b border-border flex items-center justify-between">
                                <div>
                                    <h2 className="text-xl font-bold text-foreground flex items-center gap-3 font-display">
                                        <Building2 className="text-scube-primary" size={24} />
                                        {editingProject ? "Edit Site Project" : "New Site Project"}
                                    </h2>
                                    <p className="text-muted-foreground text-xs font-medium mt-1">Configure site details and deployment status</p>
                                </div>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="p-2 rounded-full hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-8 space-y-6 bg-card">
                                {!editingProject && (
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">
                                            Project Unique ID
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.id}
                                            onChange={(e) => setFormData({ ...formData, id: e.target.value.toUpperCase() })}
                                            className="input-field h-12 font-mono"
                                            placeholder="e.g., S3-001"
                                        />
                                        <p className="text-[9px] text-muted-foreground italic ml-1">Leave blank for automatic generation</p>
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">
                                        Project Name
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="input-field h-12"
                                        placeholder="e.g., S Cube Tower II"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">
                                        Site Location
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        className="input-field h-12"
                                        placeholder="e.g., Dhanmondi, Dhaka"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">
                                        Current Status
                                    </label>
                                    <select
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                        className="input-field h-12 appearance-none bg-transparent"
                                    >
                                        <option value="Active">Operational / Active</option>
                                        <option value="Completed">Finalized / Completed</option>
                                        <option value="On Hold">Suspended / On Hold</option>
                                    </select>
                                </div>

                                <div className="flex gap-4 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="flex-1 h-12 rounded-xl border border-border text-muted-foreground font-bold hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="flex-1 btn-primary h-12 flex items-center justify-center gap-2 font-black shadow-lg shadow-scube-primary/20"
                                    >
                                        {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                                        {editingProject ? "Update Project" : "Launch Project"}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
