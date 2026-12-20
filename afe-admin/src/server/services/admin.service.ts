import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectToDatabase } from "@/server/db/connect";
import { adminRepository, type SafeAdmin } from "@/server/repositories/admin.repository";
import { tokenRepository } from "@/server/repositories/token.repository";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "@/lib/api-response";
import { signJwt } from "@/lib/auth/jwt";
import { generateSecureToken, hashToken } from "@/lib/crypto";
import { sendEmail } from "@/lib/email/provider";
import { resetPasswordTemplate, verifyEmailTemplate } from "@/lib/email/templates";

const BCRYPT_ROUNDS = 12;

export const adminService = {
  async register(input: { username: string; email: string; password: string }): Promise<SafeAdmin> {
    if (process.env.ALLOW_ADMIN_REGISTER !== "true") {
      throw new ForbiddenError("Admin self-registration is disabled in this environment.");
    }

    await connectToDatabase();
    const existing = await adminRepository.findByEmail(input.email);
    if (existing) {
      throw new ConflictError("Email is already registered.", "email");
    }

    const hashedPassword = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
    const rawToken = generateSecureToken();
    const tokenHash = hashToken(rawToken);

    const dbSession = await mongoose.startSession();
    try {
      dbSession.startTransaction();
      const admin = await adminRepository.create(
        {
          username: input.username.trim(),
          email: input.email.toLowerCase().trim(),
          password: hashedPassword,
          role: "ADMIN",
        },
        dbSession
      );
      await tokenRepository.upsertToken(admin._id, tokenHash, "verify", dbSession);
      await dbSession.commitTransaction();

      const baseUrl = (process.env.APP_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
      sendEmail(
        admin.email,
        "Verify Your A.F.E Admin Email",
        verifyEmailTemplate(`${baseUrl}/api/v1/admin/verify-email/${rawToken}`)
      ).catch((err) => console.error("[ADMIN_VERIFY_EMAIL_ERR]", err));

      return admin;
    } catch (err) {
      if (dbSession.inTransaction()) await dbSession.abortTransaction();
      throw err;
    } finally {
      await dbSession.endSession();
    }
  },

  async login(input: { email: string; password: string }): Promise<{ token: string; admin: SafeAdmin }> {
    await connectToDatabase();
    const admin = await adminRepository.findByEmail(input.email);
    if (!admin) {
      throw new UnauthorizedError("Email or password is incorrect.");
    }
    if (!admin.isVerified) {
      throw new UnauthorizedError("Please verify your email address before signing in.");
    }

    const valid = await bcrypt.compare(input.password, admin.password);
    if (!valid) {
      throw new UnauthorizedError("Email or password is incorrect.");
    }

    const token = await signJwt({ id: String(admin._id), role: "ADMIN" });
    return {
      token,
      admin: {
        _id: String(admin._id),
        username: admin.username,
        role: admin.role,
        firstname: admin.firstname,
        lastname: admin.lastname,
        dob: admin.dob,
        gender: admin.gender,
        profilePic: admin.profilePic,
        mobileno: admin.mobileno,
        email: admin.email,
        isVerified: admin.isVerified,
      },
    };
  },

  async verifyEmail(rawToken: string): Promise<void> {
    if (!rawToken) throw new ValidationError("Verification token is required.");
    await connectToDatabase();
    const record = await tokenRepository.findByToken(hashToken(rawToken), rawToken);
    if (!record) throw new ValidationError("Invalid or expired verification token.");

    const dbSession = await mongoose.startSession();
    try {
      dbSession.startTransaction();
      await adminRepository.markVerified(String(record.userId), dbSession);
      await tokenRepository.deleteById(record._id, dbSession);
      await dbSession.commitTransaction();
    } catch (err) {
      if (dbSession.inTransaction()) await dbSession.abortTransaction();
      throw err;
    } finally {
      await dbSession.endSession();
    }
  },

  async forgotPassword(email: string): Promise<void> {
    await connectToDatabase();
    const admin = await adminRepository.findByEmail(email);
    // Avoid user enumeration: return silently when email does not exist.
    if (!admin) return;

    const rawToken = generateSecureToken();
    await tokenRepository.upsertToken(String(admin._id), hashToken(rawToken), "reset");

    const baseUrl = (process.env.APP_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
    await sendEmail(
      admin.email,
      "Reset Your A.F.E Admin Password",
      resetPasswordTemplate(`${baseUrl}/auth/reset-password/${rawToken}`)
    );
  },

  async resetPassword(rawToken: string, newPassword: string): Promise<void> {
    if (!rawToken) throw new ValidationError("Reset token is required.");
    await connectToDatabase();
    const record = await tokenRepository.findByToken(hashToken(rawToken), rawToken);
    if (!record) throw new ValidationError("Invalid or expired reset token.");

    const hashed = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    const dbSession = await mongoose.startSession();
    try {
      dbSession.startTransaction();
      await adminRepository.updatePassword(String(record.userId), hashed, dbSession);
      await tokenRepository.deleteById(record._id, dbSession);
      await dbSession.commitTransaction();
    } catch (err) {
      if (dbSession.inTransaction()) await dbSession.abortTransaction();
      throw err;
    } finally {
      await dbSession.endSession();
    }
  },

  async updateProfile(
    adminId: string,
    updates: {
      username?: string;
      firstname?: string;
      lastname?: string;
      dob?: string;
      gender?: "Male" | "Female" | "Other";
      profilePic?: string;
      mobileno?: string;
    }
  ): Promise<SafeAdmin> {
    await connectToDatabase();
    const updated = await adminRepository.updateProfile(adminId, updates);
    if (!updated) throw new NotFoundError("Admin account not found.");
    return updated;
  },

  async changePassword(
    adminId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    await connectToDatabase();
    const admin = await adminRepository.findByIdWithPassword(adminId);
    if (!admin) throw new NotFoundError("Admin account not found.");

    const matches = await bcrypt.compare(currentPassword, admin.password);
    if (!matches) throw new UnauthorizedError("Current password is incorrect.");

    const hashed = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    await adminRepository.updatePassword(adminId, hashed);
  },
};
