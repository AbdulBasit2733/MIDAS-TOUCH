import { NextResponse } from "next/server";

/** Preserves legacy emailed link /admin/verify-email/:token -> /api/v1/admin/verify-email/:token */
export async function GET(
  request: Request,
  ctx: RouteContext<"/admin/verify-email/[token]">
) {
  const { token } = await ctx.params;
  return NextResponse.redirect(
    new URL(`/api/v1/admin/verify-email/${encodeURIComponent(token)}`, request.url)
  );
}
