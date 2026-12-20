import { jsonOk, withApiHandler } from "@/lib/api-response";
import { corsPreflight } from "@/lib/cors";
import { resetPasswordSchema } from "@/server/validators/admin.validator";
import { adminService } from "@/server/services/admin.service";

export const OPTIONS = corsPreflight;

export const POST = withApiHandler(
  async (request, ctx: RouteContext<"/api/v1/admin/reset-password/[token]">) => {
    const { token } = await ctx.params;
    const { password } = resetPasswordSchema.parse(await request.json());
    await adminService.resetPassword(token, password);
    return jsonOk(
      { message: "Password reset successfully." },
      200,
      request.headers.get("origin")
    );
  }
);
