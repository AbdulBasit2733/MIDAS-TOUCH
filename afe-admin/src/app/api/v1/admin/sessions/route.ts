import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import {
  sessionCreateSchema,
  sessionListQuerySchema,
} from "@/server/validators/session.validator";
import { sessionService } from "@/server/services/session.service";

export const OPTIONS = corsPreflight;

export const GET = withApiHandler(async (request) => {
  const admin = await requireAdmin(request);
  const { searchParams } = new URL(request.url);
  const query = sessionListQuerySchema.parse(Object.fromEntries(searchParams.entries()));
  const { sessions, total, totalPages } = await sessionService.listForAdmin(admin._id, query);
  return jsonOk(
    {
      message: "Sessions retrieved successfully",
      data: sessions,
      pagination: { total, page: query.page, limit: query.limit, totalPages },
    },
    200,
    request.headers.get("origin")
  );
});

export const POST = withApiHandler(async (request) => {
  const admin = await requireAdmin(request);
  const input = sessionCreateSchema.parse(await request.json());
  const data = await sessionService.create(admin._id, input);
  return jsonOk(
    { message: "Session created successfully", data },
    201,
    request.headers.get("origin")
  );
});
