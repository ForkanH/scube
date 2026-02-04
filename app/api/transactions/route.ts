import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { generateVoucherNo, generateMoneyReceiptNo } from "@/lib/utils";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const type = searchParams.get("type");
        const status = searchParams.get("status");

        const transactions = await prisma.transaction.findMany({
            where: {
                ...(type && { type: type as "DEBIT" | "CREDIT" }),
                ...(status && { status: status as "PENDING" | "PAID" | "APPROVED" | "REJECTED" }),
            },
            include: {
                project: true,
                category: true,
                bank: true,
                party: true,
            },
            orderBy: { date: "desc" },
            take: 100,
        });

        return NextResponse.json({ data: transactions });
    } catch (error) {
        console.error("Transactions fetch error:", error);
        return NextResponse.json({ data: [] });
    }
}

export async function POST(request: Request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();

        // Check if it's a batch request (new format) or single request (legacy)
        if (body.entries && Array.isArray(body.entries)) {
            // Batch request - multiple entries with shared batch_id
            const { entries, bankDetails } = body as {
                entries: Array<{
                    projectId: string;
                    categoryId: string;
                    partyName: string;
                    amount: number;
                    description?: string;
                }>;
                bankDetails: {
                    bankName: string;
                    accountName: string;
                    accountNumber: string;
                };
            };

            if (!entries || entries.length === 0) {
                return NextResponse.json({ error: "At least one entry is required" }, { status: 400 });
            }

            // Generate unique batch_id
            const batchId = `BATCH-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            const currentDate = new Date();

            // Find or create bank account
            let bankId: string | undefined;
            if (bankDetails && bankDetails.accountNumber) {
                // First try to find existing bank by account number
                let bank = await prisma.bank.findFirst({
                    where: { accountNumber: bankDetails.accountNumber },
                });

                if (bank) {
                    // Update existing bank details
                    bank = await prisma.bank.update({
                        where: { id: bank.id },
                        data: {
                            accountName: bankDetails.accountName,
                            bankName: bankDetails.bankName,
                        },
                    });
                } else {
                    // Create new bank
                    bank = await prisma.bank.create({
                        data: {
                            id: `BANK-${Date.now()}`,
                            accountNumber: bankDetails.accountNumber,
                            accountName: bankDetails.accountName,
                            bankName: bankDetails.bankName,
                            balance: 0,
                        },
                    });
                }
                bankId = bank.id;
            }

            // Create all transactions
            const createdTransactions = [];
            for (const entry of entries) {
                // Find or create party
                let partyId: string | undefined;
                if (entry.partyName) {
                    const party = await prisma.party.upsert({
                        where: { name: entry.partyName },
                        update: {},
                        create: { name: entry.partyName },
                    });
                    partyId = party.id;
                }

                const transaction = await prisma.transaction.create({
                    data: {
                        date: currentDate,
                        projectId: entry.projectId || undefined,
                        categoryId: entry.categoryId || undefined,
                        bankId,
                        partyId,
                        amount: entry.amount,
                        type: (body.type as "DEBIT" | "CREDIT") || "DEBIT",
                        status: "PENDING",
                        description: entry.description,
                        batchId,
                        createdById: session.id,
                    },
                });
                createdTransactions.push(transaction);
            }

            return NextResponse.json({
                data: createdTransactions,
                batchId,
                message: `Successfully created ${createdTransactions.length} transaction(s)`
            });
        } else {
            // Legacy single transaction request
            const { date, projectId, categoryId, bankId, partyName, amount, description, type } = body;

            // Find or create party
            let partyId: string | undefined;
            if (partyName) {
                const party = await prisma.party.upsert({
                    where: { name: partyName },
                    update: {},
                    create: { name: partyName },
                });
                partyId = party.id;
            }

            // Create transaction
            const transaction = await prisma.transaction.create({
                data: {
                    date: new Date(date),
                    projectId: projectId || undefined,
                    categoryId: categoryId || undefined,
                    bankId: bankId || undefined,
                    partyId,
                    amount: parseFloat(amount),
                    type: type || "DEBIT",
                    status: "PENDING",
                    description,
                    createdById: session.id,
                },
            });

            return NextResponse.json({ data: transaction });
        }
    } catch (error) {
        console.error("Transaction create error:", error);
        return NextResponse.json({ error: "Failed to create transaction" }, { status: 500 });
    }
}


export async function PATCH(request: Request) {
    try {
        const session = await getSession();
        if (!session || !["SUPER_ADMIN", "ADMIN"].includes(session.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { id, status, transactionRef, receiptUrl } = body;

        const updateData: Record<string, unknown> = {
            status,
            transactionRef,
            receiptUrl,
            approvedById: session.id,
        };

        // Generate voucher/receipt number based on status
        if (status === "PAID") {
            updateData.voucherNo = generateVoucherNo(new Date());
        } else if (status === "APPROVED") {
            updateData.moneyReceiptNo = generateMoneyReceiptNo(new Date());
        }

        const transaction = await prisma.transaction.update({
            where: { id },
            data: updateData,
        });

        return NextResponse.json({ data: transaction });
    } catch (error) {
        console.error("Transaction update error:", error);
        return NextResponse.json({ error: "Failed to update transaction" }, { status: 500 });
    }
}
