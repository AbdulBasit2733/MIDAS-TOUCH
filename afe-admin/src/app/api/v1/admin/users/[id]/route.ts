import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import { userService } from "@/server/services/user.service";

export const OPTIONS = corsPreflight;

export const GET = withApiHandler(
  async (request, ctx: RouteContext<"/api/v1/admin/users/[id]">) => {
    const admin = await requireAdmin(request);
    const { id } = await ctx.params;
    const data = await userService.getDetailForAdmin(admin._id, id);
    return jsonOk(
      { message: "User fetched successfully", data },
      200,
      request.headers.get("origin")
    );
  }
);

export const DELETE = withApiHandler(
  async (request, ctx: RouteContext<"/api/v1/admin/users/[id]">) => {
    const admin = await requireAdmin(request);
    const { id } = await ctx.params;
    await userService.getDetailForAdmin(admin._id, id);
    await userService.cascadeDeleteUser(id);
    return jsonOk(
      { message: "User deleted successfully" },
      200,
      request.headers.get("origin")
    );
  }
);
