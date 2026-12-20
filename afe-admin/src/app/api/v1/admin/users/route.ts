import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import { userListQuerySchema } from "@/server/validators/user.validator";
import { userService } from "@/server/services/user.service";

export const OPTIONS = corsPreflight;

export const GET = withApiHandler(async (request) => {
  const admin = await requireAdmin(request);
  const { searchParams } = new URL(request.url);
  const query = userListQuerySchema.parse(Object.fromEntries(searchParams.entries()));
  const { users, total, totalPages } = await userService.listForAdmin(admin._id, query);
  return jsonOk(
    {
      message: "Users fetched successfully",
      data: users,
      pagination: {
        totalUsers: total,
        totalPages,
        currentPage: query.page,
        pageSize: query.limit,
      },
    },
    200,
    request.headers.get("origin")
  );
});
