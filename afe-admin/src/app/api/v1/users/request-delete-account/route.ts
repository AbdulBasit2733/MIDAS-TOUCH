import { jsonOk, TooManyRequestsError, withApiHandler } from "@/lib/api-response";
import { corsPreflight } from "@/lib/cors";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { deleteAccountRequestSchema } from "@/server/validators/user.validator";
import { userService } from "@/server/services/user.service";

export const OPTIONS = corsPreflight;

export const POST = withApiHandler(async (request) => {
  const ip = getClientIp(request);
  if (!checkRateLimit(`user-del-req:${ip}`, 5, 60_000).allowed) {
    throw new TooManyRequestsError();
  }

  const { email } = deleteAccountRequestSchema.parse(await request.json());
  await userService.requestAccountDeletion(email);
  return jsonOk(
    { message: "If an account exists for that email, a confirmation link has been sent." },
    200,
    request.headers.get("origin")
  );
});
