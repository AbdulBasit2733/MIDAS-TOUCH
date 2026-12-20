import { z } from "zod";

const strongPassword = z
  .string()
  .min(8, "Password must be at least 8 characters long")
  .max(100, "Password must be at most 100 characters long")
  .regex(/[A-Z]/, "Must contain at least one uppercase letter")
  .regex(/[a-z]/, "Must contain at least one lowercase letter")
  .regex(/[0-9]/, "Must contain at least one number")
  .regex(/[\W_]/, "Must contain at least one special character");

export const userRegisterSchema = z.object({
  firstname: z.string().trim().min(2, "Firstname must be at least 2 characters").max(60),
  lastname: z.string().trim().min(2, "Lastname must be at least 2 characters").max(60),
  dob: z.string().refine((dateStr) => {
    const birthDate = new Date(dateStr);
    if (Number.isNaN(birthDate.getTime())) return false;
    const today = new Date();
    const minDate = new Date(
      today.getFullYear() - 13,
      today.getMonth(),
      today.getDate()
    );
    return birthDate <= minDate;
  }, "User must be at least 13 years old"),
  gender: z.enum(["Male", "Female", "Other"]),
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  password: strongPassword,
});

export const userLoginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const insuranceSchema = z.object({
  type: z.string().trim().min(1, "Insurance type is required").max(80),
  companyName: z.string().trim().min(1, "Company name is required").max(120),
});

export const investmentSchema = z.object({
  investmentType: z.string().trim().min(1, "Investment type is required").max(80),
  amount: z.coerce.number().min(0, "Amount cannot be negative"),
});

export const userDetailsUpdateSchema = z.object({
  firstname: z.string().trim().min(2).max(60).optional(),
  lastname: z.string().trim().min(2).max(60).optional(),
  dob: z.string().optional(),
  gender: z.enum(["Male", "Female", "Other"]).optional(),
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Phone number must be 10 digits")
    .or(z.literal(""))
    .optional(),
  // Optional per Google Play & DPDP data minimization; validated if supplied.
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
    .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$|^[A-Z0-9]{10}$/, "PAN Card must be 10 alphanumeric characters")
    .or(z.literal(""))
    .optional()
    .nullable(),
  country: z.string().trim().max(80).optional(),
  city: z.string().trim().max(80).optional(),
  occupation: z.string().trim().max(120).optional(),
  address: z.string().trim().max(300).optional(),
  profilePic: z.string().url().or(z.literal("")).optional(),
  income: z.coerce.number().min(0).optional(),
  netWorth: z.coerce.number().min(0).optional(),
  insurances: z.array(insuranceSchema).optional(),
  investments: z.array(investmentSchema).optional(),
});

export const USER_SORT_FIELDS = ["createdAt", "firstname", "lastname", "email", "income", "netWorth"] as const;

export const userListQuerySchema = z.object({
  search: z.string().trim().max(100).optional().default(""),
  gender: z.enum(["Male", "Female", "Other"]).optional(),
  isVerified: z.enum(["true", "false"]).optional(),
  city: z.string().trim().max(80).optional(),
  country: z.string().trim().max(80).optional(),
  sortBy: z.enum(USER_SORT_FIELDS).optional().default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
});

export const paymentStatusUpdateSchema = z.object({
  paymentStatus: z.enum(["Pending", "Paid", "Failed"]),
});

export const deleteAccountRequestSchema = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email address"),
});

export const confirmDeleteSchema = z.object({
  token: z.string().trim().min(16, "Invalid deletion token"),
});
