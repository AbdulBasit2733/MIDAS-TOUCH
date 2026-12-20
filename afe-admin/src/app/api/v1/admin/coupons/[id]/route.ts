import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import { couponUpdateSchema } from "@/server/validators/coupon.validator";
import { couponService } from "@/server/services/coupon.service";

export const OPTIONS = corsPreflight;

export const GET = withApiHandler(
  async (request, ctx: RouteContext<"/api/v1/admin/coupons/[id]">) => {
    const admin = await requireAdmin(request);
    const { id } = await ctx.params;
    const data = await couponService.getById(id, admin._id);
    return jsonOk(
      { message: "Coupon fetched successfully", data },
      200,
      request.headers.get("origin")
    );
  }
);

export const PUT = withApiHandler(
  async (request, ctx: RouteContext<"/api/v1/admin/coupons/[id]">) => {
    const admin = await requireAdmin(request);
    const { id } = await ctx.params;
    const input = couponUpdateSchema.parse(await request.json());
    const data = await couponService.update(id, admin._id, input);
    return jsonOk(
      { message: "Coupon updated successfully", data },
      200,
      request.headers.get("origin")
    );
  }
);

export const DELETE = withApiHandler(
  async (request, ctx: RouteContext<"/api/v1/admin/coupons/[id]">) => {
    const admin = await requireAdmin(request);
    const { id } = await ctx.params;
    await couponService.remove(id, admin._id);
    return jsonOk(
      { message: "Coupon deleted successfully" },
      200,
      request.headers.get("origin")
    );
  }
);
