import { jsonOk, withApiHandler } from "@/lib/api-response";
import { corsPreflight } from "@/lib/cors";
import { resetPasswordSchema } from "@/server/validators/admin.validator";
import { userService } from "@/server/services/user.service";

export const OPTIONS = corsPreflight;

export const POST = withApiHandler(
  async (request, ctx: RouteContext<"/api/v1/users/reset-password/[token]">) => {
    const { token } = await ctx.params;
    const { password } = resetPasswordSchema.parse(await request.json());
    await userService.resetPassword(token, password);
    return jsonOk(
      { message: "Password updated successfully" },
      200,
      request.headers.get("origin")
    );
  }
);
