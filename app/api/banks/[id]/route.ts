import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function PUT(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getSession();
        if (!session || !["SUPER_ADMIN", "DIRECTOR", "ADMIN"].includes(session.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { accountName, accountNumber, bankName, balance } = body;

        const bank = await prisma.bank.update({
            where: { id: params.id },
            data: {
                accountName,
                accountNumber,
                bankName,
                balance: balance !== undefined ? parseFloat(balance) : undefined,
            },
        });

        return NextResponse.json({ data: bank });
    } catch (error) {
        console.error("Bank update error:", error);
        return NextResponse.json({ error: "Failed to update bank account" }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getSession();
        if (!session || session.role !== "SUPER_ADMIN") {
            return NextResponse.json({ error: "Only Super Admin can delete bank accounts" }, { status: 401 });
        }

        await prisma.bank.delete({
            where: { id: params.id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Bank delete error:", error);
        return NextResponse.json({ error: "Failed to delete bank account. Ensure no transactions are linked." }, { status: 500 });
    }
}
