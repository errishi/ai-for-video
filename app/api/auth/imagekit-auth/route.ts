import { getUploadAuthParams } from "@imagekit/next/server";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
        const publicKey = process.env.NEXT_PUBLIC_PUBLIC_KEY;

        if (!privateKey || !publicKey) {
            console.error("Missing ImageKit keys in environment variables");
            return NextResponse.json(
                { error: "ImageKit configuration is missing on server" },
                { status: 500 }
            );
        }

        const authenticationParameter = getUploadAuthParams({
            privateKey,
            publicKey,
        });

        return NextResponse.json({
            authenticationParameter,
            publicKey,
        });
    } catch (error: any) {
        console.error("ImageKit auth error:", error);
        return NextResponse.json(
            { error: error?.message || "Authentication for ImageKit failed" },
            { status: 500 }
        );
    }
}