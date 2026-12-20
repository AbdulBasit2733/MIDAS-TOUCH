import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import { tutorialUpdateSchema } from "@/server/validators/tutorial.validator";
import { tutorialService } from "@/server/services/tutorial.service";

export const OPTIONS = corsPreflight;

export const GET = withApiHandler(
  async (request, ctx: RouteContext<"/api/v1/admin/tutorials/[id]">) => {
    const admin = await requireAdmin(request);
    const { id } = await ctx.params;
    const data = await tutorialService.getById(id, admin._id);
    return jsonOk(
      { message: "Tutorial fetched successfully", data },
      200,
      request.headers.get("origin")
    );
  }
);

export const PUT = withApiHandler(
  async (request, ctx: RouteContext<"/api/v1/admin/tutorials/[id]">) => {
    const admin = await requireAdmin(request);
    const { id } = await ctx.params;
    const input = tutorialUpdateSchema.parse(await request.json());
    const data = await tutorialService.update(id, admin._id, input);
    return jsonOk(
      { message: "Tutorial updated successfully", data },
      200,
      request.headers.get("origin")
    );
  }
);

export const DELETE = withApiHandler(
  async (request, ctx: RouteContext<"/api/v1/admin/tutorials/[id]">) => {
    const admin = await requireAdmin(request);
    const { id } = await ctx.params;
    await tutorialService.remove(id, admin._id);
    return jsonOk(
      { message: "Tutorial deleted successfully" },
      200,
      request.headers.get("origin")
    );
  }
);
