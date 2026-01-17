import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function GET() {
    try {
        const session = await getSession();

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        return NextResponse.json({
            success: true,
            user: {
                id: session.id,
                name: session.name,
                email: session.email,
                role: session.role,
                permissions: session.permissions,
            },
        });
    } catch (error) {
        console.error("Get user error:", error);
        return NextResponse.json({ error: "Failed to get user" }, { status: 500 });
    }
}
