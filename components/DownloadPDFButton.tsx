"use client";

import { Download } from "lucide-react";

interface DownloadButtonProps {
    transactionId: string;
    type: "voucher" | "receipt";
    label?: string;
    disabled?: boolean;
}

export default function DownloadPDFButton({
    transactionId,
    type,
    label,
    disabled = false,
}: DownloadButtonProps) {
    const handleDownload = async () => {
        try {
            const res = await fetch(`/api/pdf/${type}?id=${transactionId}`);
            if (!res.ok) throw new Error("Failed to generate PDF");

            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `${type === "voucher" ? "Voucher" : "MoneyReceipt"}-${transactionId}.pdf`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error(error);
            alert("Failed to download PDF");
        }
    };

    return (
        <button
            onClick={handleDownload}
            disabled={disabled}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded bg-scube-secondary/20 text-scube-secondary hover:bg-scube-secondary/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
            <Download size={12} />
            {label || (type === "voucher" ? "Voucher" : "Receipt")}
        </button>
    );
}
