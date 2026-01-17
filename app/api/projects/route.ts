import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const where: any = {};
        if (session.role === "EMPLOYEE") {
            const assignedProjects = session.permissions || [];
            where.id = { in: assignedProjects };
        }

        const projects = await prisma.project.findMany({
            where,
            orderBy: { name: "asc" },
        });
        return NextResponse.json({ data: projects });
    } catch (error) {
        console.error("Projects fetch error:", error);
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
        const { id, name, location, status } = body;

        if (!name || !location) {
            return NextResponse.json({ error: "Name and location are required" }, { status: 400 });
        }

        const project = await prisma.project.create({
            data: {
                id: id || `PRJ-${Date.now()}`,
                name,
                location,
                status: status || "Active",
            },
        });

        return NextResponse.json({ data: project });
    } catch (error) {
        console.error("Project create error:", error);
        return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
    }
}
