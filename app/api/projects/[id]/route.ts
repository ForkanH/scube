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
        const { name, location, status } = body;

        const project = await prisma.project.update({
            where: { id: params.id },
            data: {
                name,
                location,
                status,
            },
        });

        return NextResponse.json({ data: project });
    } catch (error) {
        console.error("Project update error:", error);
        return NextResponse.json({ error: "Failed to update project" }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getSession();
        if (!session || session.role !== "SUPER_ADMIN") {
            return NextResponse.json({ error: "Only Super Admin can delete projects" }, { status: 401 });
        }

        await prisma.project.delete({
            where: { id: params.id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Project delete error:", error);
        return NextResponse.json({ error: "Failed to delete project. Ensure no transactions are linked." }, { status: 500 });
    }
}
