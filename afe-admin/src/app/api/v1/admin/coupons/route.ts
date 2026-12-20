import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import { couponCreateSchema } from "@/server/validators/coupon.validator";
import { couponService } from "@/server/services/coupon.service";

export const OPTIONS = corsPreflight;

export const GET = withApiHandler(async (request) => {
  const admin = await requireAdmin(request);
  const data = await couponService.list(admin._id);
  return jsonOk(
    { message: "Coupons fetched successfully", data },
    200,
    request.headers.get("origin")
  );
});

export const POST = withApiHandler(async (request) => {
  const admin = await requireAdmin(request);
  const input = couponCreateSchema.parse(await request.json());
  const data = await couponService.create(admin._id, input);
  return jsonOk(
    { message: "Coupon created successfully", data },
    201,
    request.headers.get("origin")
  );
});
