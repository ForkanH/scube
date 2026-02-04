"use client";

import { useState } from "react";
import { Trash2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";

interface DeleteTransactionButtonProps {
    id: string;
}

import PremiumTooltip from "./PremiumTooltip";

export default function DeleteTransactionButton({ id }: DeleteTransactionButtonProps) {
    const [isDeleting, setIsDeleting] = useState(false);
    const router = useRouter();
    const { showToast } = useToast();

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this record? This action cannot be undone.")) return;

        setIsDeleting(true);
        try {
            const res = await fetch(`/api/transactions/${id}`, {
                method: "DELETE",
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Failed to delete transaction");
            }

            showToast("Record deleted successfully", "success");
            router.refresh();
        } catch (error: any) {
            showToast(error.message, "error");
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <PremiumTooltip content="Delete Record" variant="error" position="left">
            <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="p-2 hover:bg-white/10 rounded-lg text-muted-foreground hover:text-red-500 transition-colors disabled:opacity-50"
            >
                {isDeleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
            </button>
        </PremiumTooltip>
    );
}
