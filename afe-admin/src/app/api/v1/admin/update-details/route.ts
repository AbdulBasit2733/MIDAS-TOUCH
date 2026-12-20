import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import {
  adminChangePasswordSchema,
  adminUpdateProfileSchema,
} from "@/server/validators/admin.validator";
import { adminService } from "@/server/services/admin.service";

export const OPTIONS = corsPreflight;

export const PUT = withApiHandler(async (request) => {
  // Always scoped to authenticated admin._id — prevents IDOR.
  const admin = await requireAdmin(request);
  const input = adminUpdateProfileSchema.parse(await request.json());
  const updated = await adminService.updateProfile(admin._id, input);
  return jsonOk(
    { message: "Profile updated successfully.", data: updated },
    200,
    request.headers.get("origin")
  );
});

export const PATCH = withApiHandler(async (request) => {
  const admin = await requireAdmin(request);
  const { currentPassword, newPassword } = adminChangePasswordSchema.parse(
    await request.json()
  );
  await adminService.changePassword(admin._id, currentPassword, newPassword);
  return jsonOk(
    { message: "Password updated successfully." },
    200,
    request.headers.get("origin")
  );
});
