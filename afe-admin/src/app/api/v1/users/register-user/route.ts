import { jsonOk, TooManyRequestsError, withApiHandler } from "@/lib/api-response";
import { corsPreflight } from "@/lib/cors";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { userRegisterSchema } from "@/server/validators/user.validator";
import { userService } from "@/server/services/user.service";

export const OPTIONS = corsPreflight;

export const POST = withApiHandler(async (request) => {
  const ip = getClientIp(request);
  if (!checkRateLimit(`user-reg:${ip}`, 10, 60_000).allowed) {
    throw new TooManyRequestsError();
  }

  const input = userRegisterSchema.parse(await request.json());
  await userService.register(input);
  return jsonOk(
    { message: "Registered successfully. Please verify your email." },
    201,
    request.headers.get("origin")
  );
});
