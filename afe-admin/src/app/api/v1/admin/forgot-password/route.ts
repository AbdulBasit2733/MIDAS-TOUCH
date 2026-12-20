import { jsonOk, TooManyRequestsError, withApiHandler } from "@/lib/api-response";
import { corsPreflight } from "@/lib/cors";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { forgotPasswordSchema } from "@/server/validators/admin.validator";
import { adminService } from "@/server/services/admin.service";

export const OPTIONS = corsPreflight;

export const POST = withApiHandler(async (request) => {
  const ip = getClientIp(request);
  if (!checkRateLimit(`admin-forgot:${ip}`, 5, 60_000).allowed) {
    throw new TooManyRequestsError();
  }

  const { email } = forgotPasswordSchema.parse(await request.json());
  await adminService.forgotPassword(email);
  return jsonOk(
    { message: "If an account exists for that email, a reset link has been sent." },
    200,
    request.headers.get("origin")
  );
});
