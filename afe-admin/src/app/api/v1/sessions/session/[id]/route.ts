import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireUser } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import { sessionService } from "@/server/services/session.service";

export const OPTIONS = corsPreflight;

export const GET = withApiHandler(
  async (request, ctx: RouteContext<"/api/v1/sessions/session/[id]">) => {
    const user = await requireUser(request);
    const { id } = await ctx.params;
    const data = await sessionService.getByIdScoped(id, user.adminId);
    return jsonOk(
      { message: "Session retrieved successfully", data },
      200,
      request.headers.get("origin")
    );
  }
);
