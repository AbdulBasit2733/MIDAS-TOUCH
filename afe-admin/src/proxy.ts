import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

const { auth } = NextAuth(authConfig);

/**
 * Next.js 16 Proxy powered by NextAuth v5 (edge-safe config, no DB imports).
 */
export const proxy = auth;

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/sessions/:path*",
    "/tutorials/:path*",
    "/coupons/:path*",
    "/users/:path*",
    "/profile/:path*",
    "/settings/:path*",
    "/auth/signin",
    "/auth/signup",
  ],
};
