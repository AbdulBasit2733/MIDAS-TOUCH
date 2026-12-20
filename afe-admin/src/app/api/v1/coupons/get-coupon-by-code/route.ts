import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireUser } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import { couponService } from "@/server/services/coupon.service";

export const OPTIONS = corsPreflight;

export const GET = withApiHandler(async (request) => {
  const user = await requireUser(request);
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code") ?? "";
  const data = await couponService.validateForUser(code, user.adminId);
  return jsonOk(
    { message: "Coupon fetched successfully", data },
    200,
    request.headers.get("origin")
  );
});
