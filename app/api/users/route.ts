import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import bcrypt from "bcryptjs";

// GET - List all users (SUPER_ADMIN only)
export async function GET(request: Request) {
    try {
        const session = await getSession();
        const { searchParams } = new URL(request.url);
        const role = searchParams.get("role");

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Only SUPER_ADMIN can list all users. 
        // Others can only list users with role CLIENT.
        if (session.role !== "SUPER_ADMIN" && role !== "CLIENT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const users = await (prisma.user as any).findMany({
            where: {
                ...(role ? { role: role } : { role: { not: "SUPER_ADMIN" } })
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
            },
            orderBy: { name: "asc" },
        });

        return NextResponse.json({
            success: true,
            data: users,
        });
    } catch (error) {
        console.error("Get users error:", error);
        return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
    }
}

// POST - Create new user (SUPER_ADMIN only)
export async function POST(request: Request) {
    try {
        const session = await getSession();

        if (!session || session.role !== "SUPER_ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { name, email, password, role, permissions, servicePermissions } = await request.json();

        if (!name || !email || !password || !role) {
            return NextResponse.json({ error: "All fields are required" }, { status: 400 });
        }

        if (password.length < 6) {
            return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
        }

        // Check if email already exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return NextResponse.json({ error: "Email already in use" }, { status: 400 });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await (prisma.user as any).create({
            data: {
                name,
                email,
                password: hashedPassword,
                role,
                permissions: permissions ? JSON.stringify(permissions) : null,
                servicePermissions: servicePermissions ? JSON.stringify(servicePermissions) : null,
            },
        });

        return NextResponse.json({
            success: true,
            message: "User created successfully",
            data: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                permissions: user.permissions,
                servicePermissions: user.servicePermissions,
            },
        });
    } catch (error) {
        console.error("Create user error:", error);
        return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
    }
}
