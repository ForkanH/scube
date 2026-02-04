import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get("search");
        const type = searchParams.get("type");

        const parties = await prisma.party.findMany({
            where: {
                ...(search && { name: { contains: search } }),
                ...(type && { type: type }),
            },
            orderBy: { name: "asc" },
            take: search ? 10 : undefined,
        });

        return NextResponse.json({ data: parties });
    } catch (error) {
        console.error("Parties fetch error:", error);
        return NextResponse.json({ data: [] });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, type } = body;

        if (!name) {
            return NextResponse.json({ error: "Party name is required" }, { status: 400 });
        }

        // Use upsert to avoid duplicates
        const party = await prisma.party.upsert({
            where: { name },
            update: {},
            create: { name, type: type || null },
        });

        return NextResponse.json({ data: party });
    } catch (error) {
        console.error("Party create error:", error);
        return NextResponse.json({ error: "Failed to create party" }, { status: 500 });
    }
}
