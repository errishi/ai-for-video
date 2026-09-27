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

                // Always allow auth routes and authentication pages
                if (
                    pathname.startsWith("/api/auth") ||
                    pathname === "/login" ||
                    pathname === "/register"
                ) {
                    return true;
                }

                // Public landing page and public video GET requests
                if (
                    pathname === "/" ||
                    pathname === "/api/video" ||
                    pathname.startsWith("/api/video")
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