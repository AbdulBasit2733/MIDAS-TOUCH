import { jsonOk, TooManyRequestsError, withApiHandler } from "@/lib/api-response";
import { corsPreflight } from "@/lib/cors";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { userLoginSchema } from "@/server/validators/user.validator";
import { userService } from "@/server/services/user.service";

export const OPTIONS = corsPreflight;

export const POST = withApiHandler(async (request) => {
  const ip = getClientIp(request);
  if (!checkRateLimit(`user-login:${ip}`, 15, 60_000).allowed) {
    throw new TooManyRequestsError();
  }

  const input = userLoginSchema.parse(await request.json());
  const { token, user } = await userService.login(input);
  return jsonOk(
    {
      message: "Logged in successfully",
      token,
      user,
    },
    200,
    request.headers.get("origin")
  );
});
