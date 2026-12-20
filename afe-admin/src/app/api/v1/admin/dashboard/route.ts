import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import { dashboardService } from "@/server/services/dashboard.service";

export const OPTIONS = corsPreflight;

export const GET = withApiHandler(async (request) => {
  const admin = await requireAdmin(request);
  const metrics = await dashboardService.getMetrics(admin._id);
  return jsonOk({ data: metrics }, 200, request.headers.get("origin"));
});
