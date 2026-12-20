import { auth } from "@/auth";
import { verifyJwt } from "@/lib/auth/jwt";
import { UnauthorizedError } from "@/lib/api-response";
import { connectToDatabase } from "@/server/db/connect";
import { adminRepository, type SafeAdmin } from "@/server/repositories/admin.repository";
import { userRepository, type SafeUser } from "@/server/repositories/user.repository";

/**
 * Verifies the authenticated admin via NextAuth v5 session and confirms
 * the account still exists in MongoDB.
 */
export async function requireAdmin(_request?: Request): Promise<SafeAdmin> {
  void _request;
  const session = await auth();
  const adminId = session?.user?.id;
  if (!adminId) {
    throw new UnauthorizedError("Unauthorized: Admin session required");
  }

  await connectToDatabase();
  const admin = await adminRepository.findSafeById(adminId);
  if (!admin) {
    throw new UnauthorizedError("Unauthorized: Admin account not found");
  }
  return admin;
}

/** Server Component helper to fetch the signed-in admin without throwing. */
export async function getSessionAdmin(): Promise<SafeAdmin | null> {
  const session = await auth();
  const adminId = session?.user?.id;
  if (!adminId) return null;

  await connectToDatabase();
  return adminRepository.findSafeById(adminId);
}

/** Mobile API user auth — Bearer JWT preserved for A.F.E-App compatibility. */
export async function requireUser(request: Request): Promise<SafeUser> {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    throw new UnauthorizedError("Unauthorized: No token provided or invalid format");
  }

  const token = authHeader.slice(7).trim();
  const payload = await verifyJwt(token, "USER");
  if (!payload) {
    throw new UnauthorizedError("Unauthorized: Invalid or expired token");
  }

  await connectToDatabase();
  const user = await userRepository.findSafeById(payload.id);
  if (!user) throw new UnauthorizedError("Unauthorized: User not found");
  return user;
}
