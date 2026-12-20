import { z } from "zod";
import { jsonOk, withApiHandler } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth/guards";
import { corsPreflight } from "@/lib/cors";
import { mediaService } from "@/server/services/media.service";

const signUploadSchema = z.object({
  resourceType: z.enum(["image", "video"]).default("image"),
});

export const OPTIONS = corsPreflight;

export const POST = withApiHandler(async (request) => {
  await requireAdmin(request);
  const { resourceType } = signUploadSchema.parse(await request.json());
  const signed = mediaService.createSignedUpload(resourceType);
  return jsonOk({ data: signed }, 200, request.headers.get("origin"));
});
