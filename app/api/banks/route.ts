import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get("search");

        const banks = await prisma.bank.findMany({
            where: search
                ? {
                    OR: [
                        { accountNumber: { contains: search } },
                        { accountName: { contains: search } },
                        { bankName: { contains: search } },
                    ],
                }
                : undefined,
            orderBy: { accountName: "asc" },
            take: search ? 10 : undefined,
        });
        return NextResponse.json({ data: banks });
    } catch (error) {
        console.error("Banks fetch error:", error);
        return NextResponse.json({ data: [] });
    }
}

export async function POST(request: Request) {
    try {
        const session = await getSession();
        if (!session || !["SUPER_ADMIN", "DIRECTOR", "ADMIN"].includes(session.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { id, accountName, accountNumber, bankName, balance } = body;

        if (!accountName || !accountNumber || !bankName) {
            return NextResponse.json({ error: "Name, number and bank are required" }, { status: 400 });
        }

        const bank = await prisma.bank.create({
            data: {
                id: id || `BANK-${Date.now()}`,
                accountName,
                accountNumber,
                bankName,
                balance: parseFloat(balance || 0),
            },
        });

        return NextResponse.json({ data: bank });
    } catch (error) {
        console.error("Bank create error:", error);
        return NextResponse.json({ error: "Failed to create bank account" }, { status: 500 });
    }
}
