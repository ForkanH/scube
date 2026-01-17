import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { generateVoucherNo, generateMoneyReceiptNo } from "@/lib/utils";

export async function POST(request: Request) {
    try {
        const session = await getSession();
        if (!session || !["SUPER_ADMIN", "DIRECTOR", "ADMIN"].includes(session.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const {
            ids,
            action,
            transactionRef,
            receiptUrl,
            rejectionNotes
        } = body as {
            ids: string[];
            action: "APPROVE" | "PAY" | "REJECT";
            transactionRef?: string;
            receiptUrl?: string;
            rejectionNotes?: string;
        };

        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            return NextResponse.json({ error: "No transactions selected" }, { status: 400 });
        }

        if (!action || !["APPROVE", "PAY", "REJECT"].includes(action)) {
            return NextResponse.json({ error: "Invalid action" }, { status: 400 });
        }

        // Process all transactions in a single database transaction
        const results = await prisma.$transaction(async (tx) => {
            const processed: string[] = [];
            const failed: string[] = [];

            for (const id of ids) {
                try {
                    const transaction = await tx.transaction.findUnique({
                        where: { id },
                        select: { id: true, type: true, status: true }
                    });

                    if (!transaction) {
                        failed.push(id);
                        continue;
                    }

                    // Skip if already processed
                    if (transaction.status !== "PENDING") {
                        failed.push(id);
                        continue;
                    }

                    const updateData: Record<string, unknown> = {
                        approvedById: session.id,
                        updatedAt: new Date(),
                    };

                    switch (action) {
                        case "APPROVE":
                            // For Revenue (CREDIT) - mark as APPROVED and generate money receipt
                            // For Expenses (DEBIT) - mark as APPROVED (this is often a middle step before PAY)
                            updateData.status = "APPROVED";
                            if (transaction.type === "CREDIT") {
                                updateData.moneyReceiptNo = generateMoneyReceiptNo(new Date());
                            }
                            break;

                        case "PAY":
                            // For Expenses (DEBIT) - mark as PAID and generate voucher
                            if (transaction.type === "DEBIT") {
                                updateData.status = "PAID";
                                updateData.voucherNo = generateVoucherNo(new Date());
                                if (transactionRef) updateData.transactionRef = transactionRef;
                                if (receiptUrl) updateData.receiptUrl = receiptUrl;
                            } else {
                                // For Revenue (CREDIT) - PAY action doesn't strictly apply, but we can treat it as 'complete'
                                updateData.status = "PAID";
                            }
                            break;

                        case "REJECT":
                            updateData.status = "REJECTED";
                            if (rejectionNotes) updateData.remarks = rejectionNotes;
                            break;
                    }

                    await tx.transaction.update({
                        where: { id },
                        data: updateData,
                    });

                    processed.push(id);
                } catch (error) {
                    console.error(`Failed to process transaction ${id}:`, error);
                    failed.push(id);
                }
            }

            return { processed, failed };
        });

        return NextResponse.json({
            success: true,
            processed: results.processed.length,
            failed: results.failed.length,
            message: `Successfully ${action.toLowerCase()}ed ${results.processed.length} transaction(s)${results.failed.length > 0 ? `. ${results.failed.length} failed.` : '.'}`
        });
    } catch (error) {
        console.error("Batch transaction error:", error);
        return NextResponse.json({ error: "Failed to process batch" }, { status: 500 });
    }
}
