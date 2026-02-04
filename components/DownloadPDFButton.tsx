"use client";

import { Download } from "lucide-react";

interface DownloadButtonProps {
    transactionId?: string;
    type: "voucher" | "receipt" | "bank_receipt";
    label?: string;
    disabled?: boolean;
    url?: string | null;
}

import PremiumTooltip from "./PremiumTooltip";

export default function DownloadPDFButton({
    transactionId,
    type,
    label,
    disabled = false,
    url,
}: DownloadButtonProps) {
    const handleDownload = async () => {
        if (type === "bank_receipt") {
            if (url) window.open(url, "_blank");
            return;
        }

        try {
            const res = await fetch(`/api/pdf/${type}?id=${transactionId}`);
            if (!res.ok) throw new Error("Failed to generate PDF");

            const blob = await res.blob();
            const downloadUrl = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = downloadUrl;
            a.download = `${type === "voucher" ? "Voucher" : "MoneyReceipt"}-${transactionId}.pdf`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(downloadUrl);
        } catch (error) {
            console.error(error);
            alert("Failed to download PDF");
        }
    };

    const tooltipContent = label || (type === "bank_receipt" ? "View Bank Receipt" : type === "voucher" ? "Download Voucher" : "Download Receipt");

    return (
        <PremiumTooltip content={tooltipContent} position="bottom">
            <button
                onClick={handleDownload}
                disabled={disabled}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded bg-scube-secondary/20 text-scube-secondary hover:bg-scube-secondary/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <Download size={12} />
                {label || (type === "bank_receipt" ? "Bank Receipt" : type === "voucher" ? "Voucher" : "Receipt")}
            </button>
        </PremiumTooltip>
    );
}
