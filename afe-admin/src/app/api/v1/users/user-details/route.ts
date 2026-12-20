import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireUser } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import { userService } from "@/server/services/user.service";

export const OPTIONS = corsPreflight;

export const GET = withApiHandler(async (request) => {
  const user = await requireUser(request);
  const details = await userService.getDetails(user._id);
  return jsonOk(
    { message: "Fetched successfully", data: details },
    200,
    request.headers.get("origin")
  );
});
