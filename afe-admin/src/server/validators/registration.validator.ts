import { z } from "zod";
import { insuranceSchema, investmentSchema } from "./user.validator";

export const sessionRegistrationSchema = z.object({
  income: z.coerce.number().min(0, "Income cannot be negative"),
  netWorth: z.coerce.number().min(0, "Net worth cannot be negative"),
  // Optional to comply with Google Play data minimization; validated when supplied.
  aadharCard: z
    .string()
    .trim()
    .regex(/^\d{12}$/, "Aadhar Card must be a 12-digit number")
    .or(z.literal(""))
    .optional()
    .nullable(),
  panCard: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{10}$/, "PAN Card must be 10 alphanumeric characters")
    .or(z.literal(""))
    .optional()
    .nullable(),
  phone: z.string().trim().regex(/^\d{10}$/, "Phone number must be 10 digits"),
  insurances: z.array(insuranceSchema).optional().default([]),
  investments: z.array(investmentSchema).optional().default([]),
  selectedDate: z.string().refine((s) => !Number.isNaN(Date.parse(s)), "Invalid selected date"),
  couponId: z.string().optional().nullable(),
  originalPrice: z.coerce.number().min(0).optional(),
  discountedPrice: z.coerce.number().min(0).optional(),
});
