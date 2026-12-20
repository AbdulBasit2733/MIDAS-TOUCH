import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "@/auth.config";
import { checkRateLimit } from "@/lib/rate-limit";
import { adminLoginSchema } from "@/server/validators/admin.validator";
import { adminService } from "@/server/services/admin.service";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      id: "credentials",
      name: "Admin Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsed = adminLoginSchema.safeParse(rawCredentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;
        if (!checkRateLimit(`nextauth-admin:${email}`, 12, 60_000).allowed) {
          return null;
        }

        try {
          const { admin } = await adminService.login({ email, password });
          return {
            id: admin._id,
            email: admin.email,
            name:
              [admin.firstname, admin.lastname].filter(Boolean).join(" ") ||
              admin.username,
            username: admin.username,
            firstname: admin.firstname,
            lastname: admin.lastname,
            profilePic: admin.profilePic,
            role: admin.role,
          };
        } catch {
          return null;
        }
      },
    }),
  ],
});
