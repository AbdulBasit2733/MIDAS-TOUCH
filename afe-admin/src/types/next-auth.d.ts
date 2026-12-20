import type { DefaultSession } from "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface User {
    id: string;
    role: "ADMIN" | "USER";
    username: string;
    firstname?: string;
    lastname?: string;
    profilePic?: string;
  }

  interface Session {
    user: {
      id: string;
      role: "ADMIN" | "USER";
      username: string;
      firstname?: string;
      lastname?: string;
      profilePic?: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "ADMIN" | "USER";
    username?: string;
    firstname?: string;
    lastname?: string;
    profilePic?: string;
  }
}
