import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireUser } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";

export const OPTIONS = corsPreflight;

export const GET = withApiHandler(async (request) => {
  const user = await requireUser(request);
  return jsonOk(
    { message: "Authenticated user", data: user },
    200,
    request.headers.get("origin")
  );
});
