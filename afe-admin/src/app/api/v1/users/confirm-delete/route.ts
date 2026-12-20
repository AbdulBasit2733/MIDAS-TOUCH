import { jsonOk, TooManyRequestsError, withApiHandler } from "@/lib/api-response";
import { corsPreflight } from "@/lib/cors";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { confirmDeleteSchema } from "@/server/validators/user.validator";
import { userService } from "@/server/services/user.service";

export const OPTIONS = corsPreflight;

/** POST only — prevents CSRF/link-prefetch account deletion on GET. */
export const POST = withApiHandler(async (request) => {
  const ip = getClientIp(request);
  if (!checkRateLimit(`user-del-confirm:${ip}`, 5, 60_000).allowed) {
    throw new TooManyRequestsError();
  }

  const { token } = confirmDeleteSchema.parse(await request.json());
  await userService.confirmAccountDeletion(token);
  return jsonOk(
    { message: "Account deleted successfully." },
    200,
    request.headers.get("origin")
  );
});
