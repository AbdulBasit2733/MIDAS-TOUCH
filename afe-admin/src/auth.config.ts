import type { NextAuthConfig } from "next-auth";
import { isProtectedPath } from "@/config/nav";

/**
 * Edge/Proxy-safe Auth.js v5 configuration.
 * Keep free of Mongoose, bcryptjs, or Node-only imports.
 */
export const authConfig: NextAuthConfig = {
  trustHost: true,
  pages: {
    signIn: "/auth/signin",
  },
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = Boolean(auth?.user?.id);
      const { pathname } = nextUrl;

      if (isProtectedPath(pathname)) {
        return isLoggedIn;
      }

      if (
        isLoggedIn &&
        (pathname === "/auth/signin" || pathname === "/auth/signup")
      ) {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }

      return true;
    },
    jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.username = user.username;
        token.firstname = user.firstname;
        token.lastname = user.lastname;
        token.profilePic = user.profilePic;
      }
      if (trigger === "update" && session) {
        const next = session as Partial<{
          username: string;
          firstname: string;
          lastname: string;
          profilePic: string;
        }>;
        if (next.username !== undefined) token.username = next.username;
        if (next.firstname !== undefined) token.firstname = next.firstname;
        if (next.lastname !== undefined) token.lastname = next.lastname;
        if (next.profilePic !== undefined) token.profilePic = next.profilePic;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id;
        session.user.role = token.role ?? "ADMIN";
        session.user.username = token.username ?? "";
        session.user.firstname = token.firstname;
        session.user.lastname = token.lastname;
        session.user.profilePic = token.profilePic;
      }
      return session;
    },
  },
};
