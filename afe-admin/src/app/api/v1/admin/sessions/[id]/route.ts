import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import { sessionUpdateSchema } from "@/server/validators/session.validator";
import { sessionService } from "@/server/services/session.service";

export const OPTIONS = corsPreflight;

export const GET = withApiHandler(
  async (request, ctx: RouteContext<"/api/v1/admin/sessions/[id]">) => {
    const admin = await requireAdmin(request);
    const { id } = await ctx.params;
    const data = await sessionService.getByIdScoped(id, admin._id);
    return jsonOk(
      { message: "Session retrieved successfully", data },
      200,
      request.headers.get("origin")
    );
  }
);

export const PUT = withApiHandler(
  async (request, ctx: RouteContext<"/api/v1/admin/sessions/[id]">) => {
    const admin = await requireAdmin(request);
    const { id } = await ctx.params;
    const input = sessionUpdateSchema.parse(await request.json());
    const data = await sessionService.update(id, admin._id, input);
    return jsonOk(
      { message: "Session updated successfully", data },
      200,
      request.headers.get("origin")
    );
  }
);

export const DELETE = withApiHandler(
  async (request, ctx: RouteContext<"/api/v1/admin/sessions/[id]">) => {
    const admin = await requireAdmin(request);
    const { id } = await ctx.params;
    await sessionService.remove(id, admin._id);
    return jsonOk(
      { message: "Session deleted successfully" },
      200,
      request.headers.get("origin")
    );
  }
);
