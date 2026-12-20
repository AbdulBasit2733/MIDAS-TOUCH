import { NextResponse } from "next/server";
import { withApiHandler } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth/guards";
import { buildCorsHeaders, corsPreflight } from "@/lib/cors";
import { userService } from "@/server/services/user.service";

export const OPTIONS = corsPreflight;

export const GET = withApiHandler(async (request) => {
  const admin = await requireAdmin(request);
  const buffer = await userService.exportExcelBuffer(admin._id);
  const filename = `afe-users-${new Date().toISOString().slice(0, 10)}.xlsx`;

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      ...buildCorsHeaders(request.headers.get("origin")),
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
});
