import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function GET() {
    try {
        const project = await prisma.project.findFirst();
        if (!project) {
            return NextResponse.json({ error: "No projects found" }, { status: 400 });
        }

        const email = "employee@scube.com";
        const password = "password123";
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.upsert({
            where: { email },
            update: {
                password: hashedPassword,
                role: "EMPLOYEE",
                permissions: JSON.stringify([project.id]),
            },
            create: {
                name: "Test Employee",
                email,
                password: hashedPassword,
                role: "EMPLOYEE",
                permissions: JSON.stringify([project.id]),
            },
        });

        return NextResponse.json({
            success: true,
            message: "Test employee user created/updated",
            credentials: {
                email,
                password,
                assignedProject: project.name,
                projectId: project.id
            }
        });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
