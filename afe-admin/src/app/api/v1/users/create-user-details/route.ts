import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireUser } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import { userDetailsUpdateSchema } from "@/server/validators/user.validator";
import { userService } from "@/server/services/user.service";

export const OPTIONS = corsPreflight;

export const POST = withApiHandler(async (request) => {
  const user = await requireUser(request);
  const parsed = userDetailsUpdateSchema.parse(await request.json());
  const updated = await userService.updateDetails(user._id, parsed);
  return jsonOk(
    { message: "User details updated successfully", data: updated },
    200,
    request.headers.get("origin")
  );
});
