import { z } from "zod";

export const couponCreateSchema = z.object({
  name: z.string().trim().min(2, "Coupon name is required").max(100),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(4, "Coupon code must be at least 4 characters")
    .max(20, "Coupon code cannot exceed 20 characters")
    .regex(/^[A-Z0-9_-]+$/, "Code may contain only letters, numbers, - and _"),
  discount: z.coerce
    .number()
    .min(1, "Discount must be at least 1%")
    .max(100, "Discount cannot exceed 100%"),
  expiryDate: z.string().refine((val) => {
    const d = new Date(val);
    return !Number.isNaN(d.getTime()) && d > new Date();
  }, "Expiry date must be in the future"),
  maxUsage: z.coerce.number().int().min(1).optional().nullable(),
  isActive: z.boolean().optional().default(true),
});

export const couponUpdateSchema = z.object({
  name: z.string().trim().min(2, "Coupon name is required").max(100),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(4, "Coupon code must be at least 4 characters")
    .max(20, "Coupon code cannot exceed 20 characters")
    .regex(/^[A-Z0-9_-]+$/, "Code may contain only letters, numbers, - and _"),
  discount: z.coerce.number().min(1).max(100),
  expiryDate: z.string().refine((val) => !Number.isNaN(Date.parse(val)), "Invalid expiry date"),
  maxUsage: z.coerce.number().int().min(1).optional().nullable(),
  isActive: z.boolean().optional(),
});
