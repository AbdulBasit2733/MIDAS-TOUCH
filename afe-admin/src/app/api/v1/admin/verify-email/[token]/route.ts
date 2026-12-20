import { jsonOk, withApiHandler } from "@/lib/api-response";
import { adminService } from "@/server/services/admin.service";

export const GET = withApiHandler(
  async (request, ctx: RouteContext<"/api/v1/admin/verify-email/[token]">) => {
    const { token } = await ctx.params;
    await adminService.verifyEmail(token);
    return jsonOk(
      { message: "Admin email verified successfully." },
      200,
      request.headers.get("origin")
    );
  }
);
