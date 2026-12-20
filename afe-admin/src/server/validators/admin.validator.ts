import { z } from "zod";

const strongPassword = z
  .string()
  .min(8, "Password must be at least 8 characters long")
  .max(100, "Password must be at most 100 characters long")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .regex(/[\W_]/, "Password must contain at least one special character");

export const adminRegisterSchema = z.object({
  username: z.string().trim().min(3).max(30),
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  password: strongPassword,
});

export const adminLoginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const adminUpdateProfileSchema = z.object({
  username: z.string().trim().min(3).max(30).optional(),
  firstname: z.string().trim().max(60).optional(),
  lastname: z.string().trim().max(60).optional(),
  dob: z.string().optional(),
  gender: z.enum(["Male", "Female", "Other"]).optional(),
  profilePic: z.string().url("Invalid profile picture URL").or(z.literal("")).optional(),
  mobileno: z
    .string()
    .regex(/^\d{10}$/, "Mobile number must be 10 digits")
    .or(z.literal(""))
    .optional(),
});

export const adminChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: strongPassword,
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email address"),
});

export const resetPasswordSchema = z.object({
  password: strongPassword,
});
