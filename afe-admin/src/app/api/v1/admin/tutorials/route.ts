import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import {
  tutorialCreateSchema,
  tutorialListQuerySchema,
} from "@/server/validators/tutorial.validator";
import { tutorialService } from "@/server/services/tutorial.service";

export const OPTIONS = corsPreflight;

export const GET = withApiHandler(async (request) => {
  const admin = await requireAdmin(request);
  const { searchParams } = new URL(request.url);
  const query = tutorialListQuerySchema.parse(Object.fromEntries(searchParams.entries()));
  const { tutorials, total, totalPages } = await tutorialService.list(admin._id, query);
  return jsonOk(
    {
      message: tutorials.length > 0 ? "All tutorials fetched successfully" : "No tutorials found",
      data: tutorials,
      pagination: { total, page: query.page, pages: totalPages, limit: query.limit },
    },
    200,
    request.headers.get("origin")
  );
});

export const POST = withApiHandler(async (request) => {
  const admin = await requireAdmin(request);
  const input = tutorialCreateSchema.parse(await request.json());
  const data = await tutorialService.create(admin._id, input);
  return jsonOk(
    { message: "Tutorial created successfully", data },
    201,
    request.headers.get("origin")
  );
});
