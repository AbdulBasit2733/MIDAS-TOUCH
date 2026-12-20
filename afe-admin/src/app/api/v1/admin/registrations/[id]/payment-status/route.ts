import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import { paymentStatusUpdateSchema } from "@/server/validators/user.validator";
import { registrationService } from "@/server/services/registration.service";

export const OPTIONS = corsPreflight;

export const PATCH = withApiHandler(
  async (
    request,
    ctx: RouteContext<"/api/v1/admin/registrations/[id]/payment-status">
  ) => {
    await requireAdmin(request);
    const { id } = await ctx.params;
    const { paymentStatus } = paymentStatusUpdateSchema.parse(await request.json());
    const updated = await registrationService.updatePaymentStatus(id, paymentStatus);
    return jsonOk(
      {
        message: "Payment status updated",
        data: { _id: String(updated._id), paymentStatus: updated.paymentStatus },
      },
      200,
      request.headers.get("origin")
    );
  }
);
