import { ConnectToDatabase } from "@/lib/db";
import User from "@/models/User.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const email = body?.email?.toLowerCase().trim();
        const password = body?.password;

        if (!email || !password) {
            return NextResponse.json(
                { success: false, error: "Email and password are required." },
                { status: 400 }
            );
        }

        if (password.length < 6) {
            return NextResponse.json(
                { success: false, error: "Password must be at least 6 characters long." },
                { status: 400 }
            );
        }

        await ConnectToDatabase();

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return NextResponse.json(
                { success: false, error: "User already registered with this email." },
                { status: 400 }
            );
        }

        await User.create({
            email,
            password,
        });

        return NextResponse.json(
            { success: true, message: "User registered successfully." },
            { status: 201 }
        );
    } catch (error: any) {
        console.error("Registration error: ", error);
        return NextResponse.json(
            { success: false, error: error?.message || "Failed to register user." },
            { status: 500 }
        );
    }
}