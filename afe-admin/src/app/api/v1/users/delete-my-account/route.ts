import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireUser } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import { userService } from "@/server/services/user.service";

export const OPTIONS = corsPreflight;

/** Google Play mandatory in-app account deletion endpoint for A.F.E-App. */
export const DELETE = withApiHandler(async (request) => {
  const user = await requireUser(request);
  await userService.cascadeDeleteUser(user._id);
  return jsonOk(
    { message: "Your account and associated data have been permanently deleted." },
    200,
    request.headers.get("origin")
  );
});
