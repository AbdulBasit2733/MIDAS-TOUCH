import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireUser } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import { tutorialListQuerySchema } from "@/server/validators/tutorial.validator";
import { tutorialService } from "@/server/services/tutorial.service";

export const OPTIONS = corsPreflight;

export const GET = withApiHandler(async (request) => {
  const user = await requireUser(request);
  const { searchParams } = new URL(request.url);
  const query = tutorialListQuerySchema.parse(Object.fromEntries(searchParams.entries()));
  const { tutorials, total, totalPages } = await tutorialService.list(user.adminId, query);

  return jsonOk(
    {
      message: tutorials.length > 0 ? "Tutorials fetched successfully" : "No tutorials found",
      data: tutorials,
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
