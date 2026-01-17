import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const type = searchParams.get("type");

        const categories = await prisma.category.findMany({
            where: type ? { transactionType: type as "DEBIT" | "CREDIT" } : undefined,
            orderBy: [{ categoryName: "asc" }, { subCategoryName: "asc" }],
        });
        return NextResponse.json({ data: categories });
    } catch (error) {
        console.error("Categories fetch error:", error);
        return NextResponse.json({ data: [] });
    }
}
