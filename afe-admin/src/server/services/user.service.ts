import bcrypt from "bcryptjs";
import ExcelJS from "exceljs";
import mongoose, { isValidObjectId, Types } from "mongoose";
import { connectToDatabase } from "@/server/db/connect";
import { adminRepository } from "@/server/repositories/admin.repository";
import { userRepository, type SafeUser } from "@/server/repositories/user.repository";
import { registrationRepository } from "@/server/repositories/registration.repository";
import { tokenRepository } from "@/server/repositories/token.repository";
import {
  ConflictError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "@/lib/api-response";
import { signJwt } from "@/lib/auth/jwt";
import {
  blindIndexPii,
  encryptPii,
  generateSecureToken,
  hashToken,
  maskPan,
} from "@/lib/crypto";
import { sanitizeSpreadsheetCell, formatShortDate } from "@/lib/format";
import { sendEmail } from "@/lib/email/provider";
import {
  accountDeletionTemplate,
  resetPasswordTemplate,
  verifyEmailTemplate,
} from "@/lib/email/templates";

const BCRYPT_ROUNDS = 12;

export const userService = {
  async register(input: {
    firstname: string;
    lastname: string;
    dob: string;
    gender: "Male" | "Female" | "Other";
    email: string;
    password: string;
  }): Promise<void> {
    await connectToDatabase();
    const [existing, ownerAdmin] = await Promise.all([
      userRepository.findByEmail(input.email),
      adminRepository.findFirstAdmin(),
    ]);
    if (existing) {
      throw new ConflictError("Email already exists. Please use another email.", "email");
    }
    if (!ownerAdmin) {
      throw new NotFoundError("No administrator account configured yet.");
    }

    const hashedPassword = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
    const rawToken = generateSecureToken();
    const tokenHash = hashToken(rawToken);
    const adminObjectId = new Types.ObjectId(ownerAdmin._id);

    const dbSession = await mongoose.startSession();
    try {
      dbSession.startTransaction();
      const created = await userRepository.create(
        {
          adminId: adminObjectId,
          firstname: input.firstname.trim(),
          lastname: input.lastname.trim(),
          dob: new Date(input.dob),
          gender: input.gender,
          email: input.email.toLowerCase().trim(),
          password: hashedPassword,
          isVerified: false,
          country: "",
          phone: "",
          occupation: "",
          city: "",
          address: "",
          income: 0,
          netWorth: 0,
          insurances: [],
          investments: [],
          creator_id: adminObjectId,
          createdByModel: "Admin",
          deleteToken: null,
          deleteTokenExpiry: null,
        },
        dbSession
      );
      await tokenRepository.upsertToken(String(created._id), tokenHash, "verify", dbSession);
      await dbSession.commitTransaction();

      const baseUrl = (process.env.APP_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
      const verifyUrl = `${baseUrl}/api/v1/users/verify-email/${rawToken}`;
      if (process.env.NODE_ENV !== "production" && !process.env.SENDGRID_API_KEY) {
        console.info(`[DEV_VERIFY_EMAIL] ${created.email} -> ${verifyUrl}`);
      }
      sendEmail(
        created.email,
        "Verify Your A.F.E Account",
        verifyEmailTemplate(verifyUrl)
      ).catch((err) => console.error("[USER_VERIFY_EMAIL_ERR]", err));
    } catch (err) {
      if (dbSession.inTransaction()) await dbSession.abortTransaction();
      throw err;
    } finally {
      await dbSession.endSession();
    }
  },

  async login(input: { email: string; password: string }): Promise<{ token: string; user: SafeUser }> {
    await connectToDatabase();
    const user = await userRepository.findByEmail(input.email);
    if (!user) throw new UnauthorizedError("Email or password is incorrect.");
    if (!user.isVerified) throw new UnauthorizedError("Please verify your email first.");
    if (!user.password) throw new UnauthorizedError("Account credentials are invalid.");

    const valid = await bcrypt.compare(input.password, user.password);
    if (!valid) throw new UnauthorizedError("Email or password is incorrect.");

    const token = await signJwt({ id: String(user._id), role: "USER" });
    const safeUser = await userRepository.findSafeById(String(user._id));
    if (!safeUser) throw new NotFoundError("User not found.");

    return { token, user: safeUser };
  },

  async verifyEmail(rawToken: string): Promise<void> {
    if (!rawToken) throw new ValidationError("Verification token is required.");
    await connectToDatabase();
    const record = await tokenRepository.findByToken(hashToken(rawToken), rawToken);
    if (!record) throw new ValidationError("Invalid or expired verification token.");

    const dbSession = await mongoose.startSession();
    try {
      dbSession.startTransaction();
      await userRepository.updateFields(String(record.userId), { isVerified: true }, dbSession);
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
    const user = await userRepository.findByEmail(email);
    if (!user) return; // Prevent email enumeration.

    const rawToken = generateSecureToken();
    await tokenRepository.upsertToken(String(user._id), hashToken(rawToken), "reset");

    const baseUrl = (process.env.APP_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
    await sendEmail(
      user.email,
      "Reset Your A.F.E Password",
      resetPasswordTemplate(`${baseUrl}/user/reset-password/${rawToken}`)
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
      await userRepository.updateFields(String(record.userId), { password: hashed }, dbSession);
      await tokenRepository.deleteById(record._id, dbSession);
      await dbSession.commitTransaction();
    } catch (err) {
      if (dbSession.inTransaction()) await dbSession.abortTransaction();
      throw err;
    } finally {
      await dbSession.endSession();
    }
  },

  async requestAccountDeletion(email: string): Promise<void> {
    await connectToDatabase();
    const user = await userRepository.findByEmail(email);
    if (!user) return; // Avoid email enumeration.

    const rawToken = generateSecureToken();
    const expiry = new Date(Date.now() + 30 * 60 * 1000);
    await userRepository.updateFields(String(user._id), {
      deleteToken: hashToken(rawToken),
      deleteTokenExpiry: expiry,
    });

    const baseUrl = (process.env.APP_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
    await sendEmail(
      user.email,
      "Confirm A.F.E Account Deletion",
      accountDeletionTemplate(`${baseUrl}/user/delete-account?token=${rawToken}`)
    );
  },

  async confirmAccountDeletion(rawToken: string): Promise<void> {
    await connectToDatabase();
    const user = await userRepository.findByDeleteTokenHash(hashToken(rawToken));
    if (!user) throw new ValidationError("Deletion link is invalid or has expired.");
    await this.cascadeDeleteUser(String(user._id));
  },

  async cascadeDeleteUser(userId: string): Promise<void> {
    if (!isValidObjectId(userId)) throw new ValidationError("Invalid user ID.");
    await connectToDatabase();

    const dbSession = await mongoose.startSession();
    try {
      dbSession.startTransaction();
      await registrationRepository.deleteAllByUser(userId, dbSession);
      await tokenRepository.deleteAllByUser(userId, dbSession);
      const deleted = await userRepository.deleteById(userId, dbSession);
      if (!deleted) {
        await dbSession.abortTransaction();
        throw new NotFoundError("User not found.");
      }
      await dbSession.commitTransaction();
    } catch (err) {
      if (dbSession.inTransaction()) await dbSession.abortTransaction();
      throw err;
    } finally {
      await dbSession.endSession();
    }
  },

  async getDetails(userId: string): Promise<SafeUser> {
    await connectToDatabase();
    const user = await userRepository.findSafeById(userId);
    if (!user) throw new NotFoundError("User not found.");
    return user;
  },

  async updateDetails(
    userId: string,
    payload: Record<string, unknown>
  ): Promise<SafeUser> {
    await connectToDatabase();
    const existing = await userRepository.findByIdRaw(userId);
    if (!existing) throw new NotFoundError("User not found.");

    const updates: Record<string, unknown> = {};
    const scalarKeys = [
      "firstname",
      "lastname",
      "gender",
      "phone",
      "country",
      "city",
      "occupation",
      "address",
      "profilePic",
      "income",
      "netWorth",
      "insurances",
      "investments",
    ] as const;

    for (const key of scalarKeys) {
      if (payload[key] !== undefined) updates[key] = payload[key];
    }
    if (typeof payload.dob === "string" && payload.dob) {
      const parsed = new Date(payload.dob);
      if (Number.isNaN(parsed.getTime())) throw new ValidationError("Invalid date of birth.");
      updates.dob = parsed;
    }

    const aadharRaw = typeof payload.aadharCard === "string" ? payload.aadharCard.trim() : "";
    const panRaw = typeof payload.panCard === "string" ? payload.panCard.trim().toUpperCase() : "";

    const hashChecks: { aadharHash?: string; panHash?: string; aadharCard?: string; panCard?: string } = {};
    if (aadharRaw) {
      const encrypted = encryptPii(aadharRaw);
      const hash = blindIndexPii(aadharRaw);
      hashChecks.aadharHash = hash;
      hashChecks.aadharCard = aadharRaw;
      updates.aadharCard = encrypted;
      updates.aadharHash = hash;
    }
    if (panRaw) {
      const encrypted = encryptPii(panRaw);
      const hash = blindIndexPii(panRaw);
      hashChecks.panHash = hash;
      hashChecks.panCard = panRaw;
      updates.panCard = encrypted;
      updates.panHash = hash;
    }

    if (Object.keys(hashChecks).length > 0) {
      const conflict = await userRepository.findIdentityConflict(userId, hashChecks);
      if (conflict) {
        throw new ConflictError(
          `This ${conflict.field === "aadharCard" ? "Aadhar" : "PAN"} number is already linked to another account.`,
          conflict.field
        );
      }
    }

    const updated = await userRepository.updateFields(userId, updates);
    if (!updated) throw new NotFoundError("User not found.");
    return updated;
  },

  async listForAdmin(
    adminId: string,
    query: {
      search?: string;
      gender?: "Male" | "Female" | "Other";
      isVerified?: "true" | "false";
      city?: string;
      country?: string;
      sortBy: string;
      sortOrder: "asc" | "desc";
      page: number;
      limit: number;
    }
  ) {
    await connectToDatabase();
    return userRepository.listPaginated({ adminId, ...query });
  },

  async getDetailForAdmin(adminId: string, userId: string) {
    await connectToDatabase();
    const user = await userRepository.findDetailForAdmin(adminId, userId);
    if (!user) throw new NotFoundError("User not found.");
    const registeredSessions = await registrationRepository.findByUserPopulated(userId);
    return { ...user, registeredSessions };
  },

  async exportExcelBuffer(adminId: string): Promise<Buffer> {
    await connectToDatabase();
    const rows = await userRepository.exportWithRegistrations(adminId);

    const workbook = new ExcelJS.Workbook();
    workbook.creator = "A.F.E Admin";
    const sheet = workbook.addWorksheet("Users & Sessions");
    sheet.columns = [
      { header: "Full Name", key: "fullName", width: 24 },
      { header: "Email", key: "email", width: 28 },
      { header: "Phone", key: "phone", width: 16 },
      { header: "DOB", key: "dob", width: 14 },
      { header: "Gender", key: "gender", width: 10 },
      { header: "Verified", key: "verified", width: 10 },
      { header: "PAN (Masked)", key: "pan", width: 15 },
      { header: "Occupation", key: "occupation", width: 20 },
      { header: "Income (INR)", key: "income", width: 15 },
      { header: "Net Worth (INR)", key: "netWorth", width: 16 },
      { header: "Session Title", key: "sessionTitle", width: 28 },
      { header: "Session Date", key: "sessionDate", width: 16 },
      { header: "Payment Status", key: "paymentStatus", width: 14 },
    ];

    for (const user of rows) {
      const sessionMap = new Map<string, string>();
      for (const s of user.sessionDocs ?? []) {
        sessionMap.set(String(s._id), String(s.title ?? ""));
      }

      const base = {
        fullName: sanitizeSpreadsheetCell(`${user.firstname ?? ""} ${user.lastname ?? ""}`.trim()),
        email: sanitizeSpreadsheetCell(user.email),
        phone: sanitizeSpreadsheetCell(user.phone),
        dob: sanitizeSpreadsheetCell(formatShortDate(user.dob)),
        gender: sanitizeSpreadsheetCell(user.gender),
        verified: user.isVerified ? "Yes" : "No",
        pan: sanitizeSpreadsheetCell(maskPan(user.panCard)),
        occupation: sanitizeSpreadsheetCell(user.occupation),
        income: typeof user.income === "number" ? user.income : 0,
        netWorth: typeof user.netWorth === "number" ? user.netWorth : 0,
      };

      const regs = Array.isArray(user.registrations) ? user.registrations : [];
      if (regs.length === 0) {
        sheet.addRow({
          ...base,
          sessionTitle: "None",
          sessionDate: "—",
          paymentStatus: "—",
        });
      } else {
        for (const reg of regs) {
          sheet.addRow({
            ...base,
            sessionTitle: sanitizeSpreadsheetCell(sessionMap.get(String(reg.sessionId)) ?? "Unknown"),
            sessionDate: sanitizeSpreadsheetCell(formatShortDate(reg.selectedDate)),
            paymentStatus: sanitizeSpreadsheetCell(reg.paymentStatus ?? "Pending"),
          });
        }
      }
    }

    sheet.getRow(1).font = { bold: true };
    const arrayBuffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(arrayBuffer);
  },
};
