import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireUser } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import { tutorialService } from "@/server/services/tutorial.service";

export const OPTIONS = corsPreflight;

export const GET = withApiHandler(
  async (request, ctx: RouteContext<"/api/v1/tutorials/user/tutorial/[id]">) => {
    const user = await requireUser(request);
    const { id } = await ctx.params;
    const data = await tutorialService.getById(id, user.adminId);
    return jsonOk(
      { message: "Tutorial fetched successfully", data },
      200,
      request.headers.get("origin")
    );
  }
);
