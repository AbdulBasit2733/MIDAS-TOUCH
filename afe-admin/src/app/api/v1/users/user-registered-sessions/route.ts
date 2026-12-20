import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireUser } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import { connectToDatabase } from "@/server/db/connect";
import { registrationRepository } from "@/server/repositories/registration.repository";

export const OPTIONS = corsPreflight;

export const GET = withApiHandler(async (request) => {
  const user = await requireUser(request);
  await connectToDatabase();
  const data = await registrationRepository.findByUserPopulated(user._id);
  return jsonOk(
    {
      message: data.length > 0 ? "Registered sessions fetched successfully" : "No registered sessions found",
      data,
    },
    200,
    request.headers.get("origin")
  );
});
