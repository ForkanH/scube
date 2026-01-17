import jsPDF from "jspdf";
import "jspdf-autotable";

// Extend jsPDF with autotable
declare module "jspdf" {
    interface jsPDF {
        autoTable: (options: unknown) => jsPDF;
    }
}

interface VoucherData {
    voucherNo: string;
    date: string;
    projectName: string;
    partyName: string;
    categoryName: string;
    description: string;
    amount: number;
    transactionRef?: string;
    bankName?: string;
}

interface MoneyReceiptData {
    receiptNo: string;
    date: string;
    projectName: string;
    receivedFrom: string;
    categoryName: string;
    description: string;
    amount: number;
    transactionRef?: string;
    bankName?: string;
}

function formatCurrency(amount: number): string {
    return new Intl.NumberFormat("en-BD", {
        style: "currency",
        currency: "BDT",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

function numberToWords(num: number): string {
    const ones = [
        "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
        "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
        "Seventeen", "Eighteen", "Nineteen"
    ];
    const tens = [
        "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"
    ];

    if (num === 0) return "Zero";
    if (num < 20) return ones[num];
    if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 ? " " + ones[num % 10] : "");
    if (num < 1000) return ones[Math.floor(num / 100)] + " Hundred" + (num % 100 ? " " + numberToWords(num % 100) : "");
    if (num < 100000) return numberToWords(Math.floor(num / 1000)) + " Thousand" + (num % 1000 ? " " + numberToWords(num % 1000) : "");
    if (num < 10000000) return numberToWords(Math.floor(num / 100000)) + " Lakh" + (num % 100000 ? " " + numberToWords(num % 100000) : "");
    return numberToWords(Math.floor(num / 10000000)) + " Crore" + (num % 10000000 ? " " + numberToWords(num % 10000000) : "");
}

export function generateVoucherPDF(data: VoucherData): jsPDF {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

    // Colors
    const primaryColor = [30, 58, 95]; // SCube Navy
    const textColor = [51, 51, 51];

    // Header
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, 210, 35, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("SCube Development", 15, 18);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Construction & Development", 15, 25);

    // Voucher Title
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("PAYMENT VOUCHER", 105, 50, { align: "center" });

    // Voucher Info Box
    doc.setDrawColor(200, 200, 200);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(130, 55, 65, 25, 3, 3, "FD");

    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Voucher No:", 135, 63);
    doc.text("Date:", 135, 73);

    doc.setFont("helvetica", "normal");
    doc.text(data.voucherNo, 165, 63);
    doc.text(data.date, 165, 73);

    // Main Content
    const startY = 90;
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);

    // Pay To
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("Pay To:", 15, startY);
    doc.setFont("helvetica", "normal");
    doc.text(data.partyName, 50, startY);

    // Project
    doc.setFont("helvetica", "bold");
    doc.text("Project:", 15, startY + 10);
    doc.setFont("helvetica", "normal");
    doc.text(data.projectName, 50, startY + 10);

    // Category
    doc.setFont("helvetica", "bold");
    doc.text("Category:", 15, startY + 20);
    doc.setFont("helvetica", "normal");
    doc.text(data.categoryName, 50, startY + 20);

    // Description
    doc.setFont("helvetica", "bold");
    doc.text("Purpose:", 15, startY + 30);
    doc.setFont("helvetica", "normal");
    const descLines = doc.splitTextToSize(data.description, 140);
    doc.text(descLines, 50, startY + 30);

    // Amount Table
    const tableY = startY + 50;
    doc.autoTable({
        startY: tableY,
        head: [["Description", "Amount (BDT)"]],
        body: [[data.description, formatCurrency(data.amount)]],
        foot: [["Total", formatCurrency(data.amount)]],
        theme: "grid",
        headStyles: { fillColor: primaryColor, textColor: [255, 255, 255] },
        footStyles: { fillColor: [240, 240, 240], textColor: textColor, fontStyle: "bold" },
        margin: { left: 15, right: 15 },
        columnStyles: {
            0: { cellWidth: 130 },
            1: { cellWidth: 45, halign: "right" },
        },
    });

    // Amount in Words
    const afterTableY = tableY + 40;
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Amount in Words:", 15, afterTableY);
    doc.setFont("helvetica", "normal");
    doc.text(`${numberToWords(Math.round(data.amount))} Taka Only`, 55, afterTableY);

    // Transaction Details
    if (data.transactionRef || data.bankName) {
        doc.setFont("helvetica", "bold");
        doc.text("Payment Details:", 15, afterTableY + 15);
        doc.setFont("helvetica", "normal");
        if (data.bankName) doc.text(`Bank: ${data.bankName}`, 55, afterTableY + 15);
        if (data.transactionRef) doc.text(`Transaction ID: ${data.transactionRef}`, 55, afterTableY + 22);
    }

    // Signatures
    const sigY = 230;
    doc.setDrawColor(100, 100, 100);
    doc.line(15, sigY, 65, sigY);
    doc.line(80, sigY, 130, sigY);
    doc.line(145, sigY, 195, sigY);

    doc.setFontSize(9);
    doc.text("Prepared By", 30, sigY + 5);
    doc.text("Checked By", 95, sigY + 5);
    doc.text("Approved By", 160, sigY + 5);

    // Footer
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 280, 210, 17, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.text("SCube Development | Chittagong, Bangladesh | www.scube.dev", 105, 288, { align: "center" });

    return doc;
}

export function generateMoneyReceiptPDF(data: MoneyReceiptData): jsPDF {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

    // Colors
    const primaryColor = [30, 58, 95];
    const accentColor = [59, 130, 246];
    const textColor = [51, 51, 51];

    // Header
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, 210, 35, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("SCube Development", 15, 18);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Construction & Development", 15, 25);

    // Receipt Title
    doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("MONEY RECEIPT", 105, 50, { align: "center" });

    // Receipt Info Box
    doc.setDrawColor(200, 200, 200);
    doc.setFillColor(236, 253, 245);
    doc.roundedRect(130, 55, 65, 25, 3, 3, "FD");

    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Receipt No:", 135, 63);
    doc.text("Date:", 135, 73);

    doc.setFont("helvetica", "normal");
    doc.text(data.receiptNo, 165, 63);
    doc.text(data.date, 165, 73);

    // Main Content
    const startY = 90;
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);

    // Received From
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("Received From:", 15, startY);
    doc.setFont("helvetica", "normal");
    doc.text(data.receivedFrom, 55, startY);

    // Project
    doc.setFont("helvetica", "bold");
    doc.text("Project:", 15, startY + 10);
    doc.setFont("helvetica", "normal");
    doc.text(data.projectName, 55, startY + 10);

    // Category
    doc.setFont("helvetica", "bold");
    doc.text("Category:", 15, startY + 20);
    doc.setFont("helvetica", "normal");
    doc.text(data.categoryName, 55, startY + 20);

    // Description
    doc.setFont("helvetica", "bold");
    doc.text("Purpose:", 15, startY + 30);
    doc.setFont("helvetica", "normal");
    const descLines = doc.splitTextToSize(data.description, 140);
    doc.text(descLines, 55, startY + 30);

    // Amount Box
    const amountY = startY + 55;
    doc.setFillColor(236, 253, 245);
    doc.setDrawColor(34, 197, 94);
    doc.roundedRect(15, amountY, 180, 30, 3, 3, "FD");

    doc.setTextColor(34, 197, 94);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Amount Received:", 25, amountY + 12);
    doc.setFontSize(18);
    doc.text(formatCurrency(data.amount), 170, amountY + 12, { align: "right" });

    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`(${numberToWords(Math.round(data.amount))} Taka Only)`, 25, amountY + 23);

    // Payment Info
    if (data.transactionRef || data.bankName) {
        const infoY = amountY + 45;
        doc.setFont("helvetica", "bold");
        doc.text("Payment Details:", 15, infoY);
        doc.setFont("helvetica", "normal");
        if (data.bankName) doc.text(`Deposited To: ${data.bankName}`, 55, infoY);
        if (data.transactionRef) doc.text(`Transaction Reference: ${data.transactionRef}`, 55, infoY + 8);
    }

    // Signature
    const sigY = 220;
    doc.setDrawColor(100, 100, 100);
    doc.line(130, sigY, 195, sigY);
    doc.setFontSize(9);
    doc.text("Authorized Signature", 150, sigY + 5);

    // Note
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text("This is a computer generated receipt.", 105, 250, { align: "center" });

    // Footer
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 280, 210, 17, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.text("SCube Development | Chittagong, Bangladesh | www.scube.dev", 105, 288, { align: "center" });

    return doc;
}
