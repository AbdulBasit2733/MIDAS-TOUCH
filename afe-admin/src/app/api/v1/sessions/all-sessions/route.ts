import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireUser } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import { sessionListQuerySchema } from "@/server/validators/session.validator";
import { sessionService } from "@/server/services/session.service";

export const OPTIONS = corsPreflight;

export const GET = withApiHandler(async (request) => {
  const user = await requireUser(request);
  const { searchParams } = new URL(request.url);
  const query = sessionListQuerySchema.parse(Object.fromEntries(searchParams.entries()));
  const { sessions, total, totalPages } = await sessionService.listForUser(user.adminId, query);

  return jsonOk(
    {
      message: sessions.length > 0 ? "Sessions retrieved successfully" : "No sessions found",
      data: sessions,
      pagination: {
        total,
        page: query.page,
        pages: totalPages,
        limit: query.limit,
        hasNextPage: query.page < totalPages,
        hasPrevPage: query.page > 1,
      },
    },
    200,
    request.headers.get("origin")
  );
});
