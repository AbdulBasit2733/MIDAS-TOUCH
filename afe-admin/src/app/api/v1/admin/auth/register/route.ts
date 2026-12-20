import { jsonOk, TooManyRequestsError, withApiHandler } from "@/lib/api-response";
import { corsPreflight } from "@/lib/cors";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { adminRegisterSchema } from "@/server/validators/admin.validator";
import { adminService } from "@/server/services/admin.service";

export const OPTIONS = corsPreflight;

export const POST = withApiHandler(async (request) => {
  const ip = getClientIp(request);
  if (!checkRateLimit(`admin-reg:${ip}`, 5, 60_000).allowed) {
    throw new TooManyRequestsError();
  }

  const input = adminRegisterSchema.parse(await request.json());
  const admin = await adminService.register(input);
  return jsonOk(
    {
      message: "Admin registered successfully. Please verify your email.",
      data: admin,
    },
    201,
    request.headers.get("origin")
  );
});
