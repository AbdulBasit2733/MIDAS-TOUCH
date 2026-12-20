import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireUser } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import { sessionRegistrationSchema } from "@/server/validators/registration.validator";
import { registrationService } from "@/server/services/registration.service";

export const OPTIONS = corsPreflight;

export const POST = withApiHandler(
  async (request, ctx: RouteContext<"/api/v1/forms/register-session/[sessionId]">) => {
    const user = await requireUser(request);
    const { sessionId } = await ctx.params;
    const raw = await request.json();
    // Accept both { formData: {...} } (legacy A.F.E-App payload) and flat JSON.
    const candidate = raw?.formData ?? raw;
    const input = sessionRegistrationSchema.parse(candidate);

    const result = await registrationService.registerOrReschedule(user, sessionId, input);
    return jsonOk(
      {
        message: result.isRescheduled
          ? "Session rescheduled successfully"
          : "Session registered successfully",
        data: result.data,
      },
      result.isRescheduled ? 200 : 201,
      request.headers.get("origin")
    );
  }
);
