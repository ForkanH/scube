import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const transaction = await prisma.transaction.findUnique({
            where: { id: params.id },
            include: {
                project: true,
                category: true,
                bank: true,
                party: true,
            },
        });

        if (!transaction) {
            return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
        }

        // Check project access for Employee
        if (session.role === "EMPLOYEE") {
            const assignedProjects = session.permissions || [];
            if (transaction.projectId && !assignedProjects.includes(transaction.projectId)) {
                return NextResponse.json({ error: "Access denied to this project" }, { status: 403 });
            }
        }

        return NextResponse.json({ data: transaction });
    } catch (error) {
        console.error("Transaction fetch error:", error);
        return NextResponse.json({ error: "Failed to fetch transaction" }, { status: 500 });
    }
}

export async function PUT(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { date, projectId, categoryId, bankId, partyName, amount, description } = body;

        const currentTx = await prisma.transaction.findUnique({
            where: { id: params.id }
        });

        if (!currentTx) {
            return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
        }

        // Permission & Status Lock Check
        if (session.role === "EMPLOYEE") {
            // Cannot edit if not PENDING
            if (currentTx.status !== "PENDING") {
                return NextResponse.json({ error: "Only pending transactions can be edited by employees" }, { status: 403 });
            }

            // Must have access to current project and new project
            const assignedProjects = session.permissions || [];
            if (currentTx.projectId && !assignedProjects.includes(currentTx.projectId)) {
                return NextResponse.json({ error: "Access denied to current project" }, { status: 403 });
            }
            if (projectId && !assignedProjects.includes(projectId)) {
                return NextResponse.json({ error: "Access denied to new project" }, { status: 403 });
            }
        }

        // Find or create party if name changed
        let partyId = currentTx.partyId;
        if (partyName) {
            const party = await prisma.party.upsert({
                where: { name: partyName },
                update: {},
                create: { name: partyName },
            });
            partyId = party.id;
        }

        const transaction = await prisma.transaction.update({
            where: { id: params.id },
            data: {
                date: date ? new Date(date) : undefined,
                projectId: projectId || undefined,
                categoryId: categoryId || undefined,
                bankId: bankId || undefined,
                partyId,
                amount: amount ? parseFloat(amount) : undefined,
                description,
            },
        });

        return NextResponse.json({ data: transaction });
    } catch (error) {
        console.error("Transaction update error:", error);
        return NextResponse.json({ error: "Failed to update transaction" }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getSession();
        if (!session || !["SUPER_ADMIN", "ADMIN", "DIRECTOR"].includes(session.role)) {
            return NextResponse.json({ error: "Employees are not authorized to delete records" }, { status: 403 });
        }

        await prisma.transaction.delete({
            where: { id: params.id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Transaction delete error:", error);
        return NextResponse.json({ error: "Failed to delete transaction" }, { status: 500 });
    }
}
