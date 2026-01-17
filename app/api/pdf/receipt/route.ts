import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateMoneyReceiptPDF } from "@/lib/pdf";
import { formatDate } from "@/lib/utils";
import { getSession } from "@/lib/auth";

export async function GET(request: Request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json({ error: "Transaction ID required" }, { status: 400 });
        }

        const transaction = await prisma.transaction.findUnique({
            where: { id },
            include: {
                project: true,
                category: true,
                party: true,
                bank: true,
            },
        });

        if (!transaction) {
            return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
        }

        // Role-based scoping
        if (session.role === "EMPLOYEE") {
            const assignedProjects = session.permissions || [];
            if (transaction.projectId && !assignedProjects.includes(transaction.projectId)) {
                return NextResponse.json({ error: "Access denied to this project" }, { status: 403 });
            }
        }

        if (transaction.type !== "CREDIT") {
            return NextResponse.json({ error: "Not a revenue entry" }, { status: 400 });
        }

        const pdf = generateMoneyReceiptPDF({
            receiptNo: transaction.moneyReceiptNo || `MR-${transaction.id.slice(0, 8)}`,
            date: formatDate(transaction.date),
            projectName: transaction.project?.name || "N/A",
            receivedFrom: transaction.party?.name || "N/A",
            categoryName: transaction.category
                ? `${transaction.category.categoryName} - ${transaction.category.subCategoryName}`
                : "N/A",
            description: transaction.description || "Payment Received",
            amount: transaction.amount,
            transactionRef: transaction.transactionRef || undefined,
            bankName: transaction.bank?.accountName || undefined,
        });

        const pdfBuffer = pdf.output("arraybuffer");

        return new NextResponse(pdfBuffer, {
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="MoneyReceipt-${transaction.moneyReceiptNo || transaction.id}.pdf"`,
            },
        });
    } catch (error) {
        console.error("Receipt PDF error:", error);
        return NextResponse.json({ error: "Failed to generate PDF" }, { status: 500 });
    }
}
