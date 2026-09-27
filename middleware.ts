import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
    function middleware() {
        return NextResponse.next();
    },
    {
        callbacks: {
            authorized({ req, token }) {
                const { pathname } = req.nextUrl;

                // Keep authentication pages and NextAuth endpoints public, but
                // do not expose protected application routes under /api/auth.
                if (
                    pathname === "/api/auth/register" ||
                    pathname.startsWith("/api/auth/signin") ||
                    pathname.startsWith("/api/auth/signout") ||
                    pathname.startsWith("/api/auth/callback") ||
                    pathname.startsWith("/api/auth/session") ||
                    pathname.startsWith("/api/auth/csrf") ||
                    pathname.startsWith("/api/auth/providers") ||
                    pathname === "/login" ||
                    pathname === "/register"
                ) {
                    return true;
                }

                // The showcase is public, but creating a video requires a session.
                if (
                    pathname === "/" ||
                    pathname === "/hero-portrait.jpg" ||
                    (pathname === "/api/video" && req.method === "GET")
                ) {
                    return true;
                }

                return !!token;
            },
        },
    }
);


export const config = {
    matcher: [
        /**
         * Match all the request paths except:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public folder
         */

        "/((?!_next/static|_next/image|favicon.ico|public/).*)",
    ]
}