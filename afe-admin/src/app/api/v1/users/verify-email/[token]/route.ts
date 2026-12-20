import { jsonOk, withApiHandler } from "@/lib/api-response";
import { userService } from "@/server/services/user.service";

export const GET = withApiHandler(
  async (request, ctx: RouteContext<"/api/v1/users/verify-email/[token]">) => {
    const { token } = await ctx.params;
    await userService.verifyEmail(token);
    return jsonOk(
      { message: "Email verified successfully" },
      200,
      request.headers.get("origin")
    );
  }
);
