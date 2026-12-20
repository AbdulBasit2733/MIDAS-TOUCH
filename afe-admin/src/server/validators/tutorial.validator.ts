import { z } from "zod";

export const TUTORIAL_SORT_FIELDS = ["createdAt", "title"] as const;

export const tutorialCreateSchema = z.object({
  title: z.string().trim().min(4, "Title must be at least 4 characters").max(150),
  description: z
    .string()
    .trim()
    .min(4, "Description must be at least 4 characters")
    .max(2000),
  thumbnailUrl: z.string().trim().url("Please provide a valid thumbnail URL"),
  videoUrl: z.string().trim().url("Please provide a valid video URL"),
});

export const tutorialUpdateSchema = tutorialCreateSchema;

export const tutorialListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  search: z.string().trim().max(100).optional().default(""),
  sortBy: z.enum(TUTORIAL_SORT_FIELDS).optional().default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
  createdBy: z.enum(["Admin", "User"]).optional(),
});
