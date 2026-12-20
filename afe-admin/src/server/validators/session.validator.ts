import { z } from "zod";

export const sessionCreateSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(200),
  description: z
    .string()
    .trim()
    .min(5, "Description must be at least 5 characters")
    .max(2000),
  sessionType: z.enum(["NORMAL", "DDFPL"]),
  mode: z.enum(["Online", "Offline"]),
  price: z.coerce.number().min(0, "Price cannot be negative").max(10_000_000),
  thumbnail: z.string().trim().url("Please provide a valid thumbnail URL"),
  dateTimes: z
    .array(
      z.string().refine((s) => !Number.isNaN(Date.parse(s)), "Invalid date/time slot")
    )
    .min(1, "At least 1 date/time slot is required")
    .max(3, "Maximum 3 date/time slots allowed"),
});

export const sessionUpdateSchema = sessionCreateSchema;

export const sessionListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  search: z.string().trim().max(100).optional().default(""),
  sessionType: z.enum(["NORMAL", "DDFPL"]).optional(),
  mode: z.enum(["Online", "Offline"]).optional(),
  date: z.string().optional(),
});
