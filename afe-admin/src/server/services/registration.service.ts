import mongoose, { isValidObjectId } from "mongoose";
import { connectToDatabase } from "@/server/db/connect";
import { sessionRepository } from "@/server/repositories/session.repository";
import { couponRepository } from "@/server/repositories/coupon.repository";
import { registrationRepository } from "@/server/repositories/registration.repository";
import { userRepository, type SafeUser } from "@/server/repositories/user.repository";
import { NotFoundError, ValidationError } from "@/lib/api-response";
import { blindIndexPii, encryptPii } from "@/lib/crypto";
import { formatDateTime } from "@/lib/format";
import { sendEmail } from "@/lib/email/provider";
import { sessionRegistrationTemplate } from "@/lib/email/templates";

export interface RegistrationInput {
  income: number;
  netWorth: number;
  aadharCard?: string | null;
  panCard?: string | null;
  phone: string;
  insurances: { type: string; companyName: string }[];
  investments: { investmentType: string; amount: number }[];
  selectedDate: string;
  couponId?: string | null;
  originalPrice?: number;
  discountedPrice?: number;
}

export const registrationService = {
  async registerOrReschedule(
    user: SafeUser,
    sessionId: string,
    input: RegistrationInput
  ) {
    if (!isValidObjectId(sessionId)) {
      throw new ValidationError("Invalid session ID format.");
    }

    await connectToDatabase();
    const now = new Date();
    const selectedDateTime = new Date(input.selectedDate);
    if (Number.isNaN(selectedDateTime.getTime())) {
      throw new ValidationError("Invalid selected date.");
    }
    if (selectedDateTime < now) {
      throw new ValidationError("Cannot register for past session dates.");
    }

    // Parallel read-only checks OUTSIDE any MongoDB transaction.
    const [session, existingReg, conflictIn24h, coupon] = await Promise.all([
      sessionRepository.findByIdScoped(sessionId, user.adminId),
      registrationRepository.findExisting(sessionId, user._id),
      registrationRepository.findWithin24Hours(user._id, sessionId, selectedDateTime),
      input.couponId && isValidObjectId(input.couponId)
        ? couponRepository.findByIdScoped(input.couponId, user.adminId)
        : Promise.resolve(null),
    ]);

    if (!session) throw new NotFoundError("Session not found.");

    const validSlot = session.dateTimes.some(
      (dt) => new Date(dt).getTime() === selectedDateTime.getTime()
    );
    if (!validSlot) {
      throw new ValidationError("Selected date is not available for this session.");
    }

    if (conflictIn24h) {
      throw new ValidationError(
        `Cannot register within 24 hours of another session (${formatDateTime(conflictIn24h.selectedDate)}).`
      );
    }

    // Fixed inverted logic from legacy kkServer: DDFPL requires a completed/past NORMAL session.
    if (session.sessionType === "DDFPL") {
      const attendedNormal = await registrationRepository.hasAttendedNormalSession(user._id, now);
      if (!attendedNormal) {
        throw new ValidationError(
          "You must attend a NORMAL session before registering for DDFPL."
        );
      }
    }

    // Server-side authoritative price & coupon calculation (never trust client price).
    const originalPrice = session.price;
    let discountedPrice = originalPrice;
    let validatedCouponId: string | null = null;

    if (input.couponId) {
      if (!coupon) throw new ValidationError("Coupon not found for your organization.");
      if (!coupon.isActive) throw new ValidationError("Coupon is no longer active.");
      if (new Date(coupon.expiryDate) <= now) throw new ValidationError("Coupon has expired.");
      if (coupon.maxUsage !== null && coupon.usageCount >= coupon.maxUsage) {
        throw new ValidationError("Coupon usage limit has been reached.");
      }

      const discountAmount = (originalPrice * coupon.discount) / 100;
      discountedPrice = Math.max(0, Number((originalPrice - discountAmount).toFixed(2)));
      validatedCouponId = coupon._id;
    }

    const userUpdates: Record<string, unknown> = {
      income: input.income,
      netWorth: input.netWorth,
      phone: input.phone,
      insurances: input.insurances,
      investments: input.investments,
    };

    if (input.aadharCard?.trim()) {
      userUpdates.aadharCard = encryptPii(input.aadharCard);
      userUpdates.aadharHash = blindIndexPii(input.aadharCard);
    }
    if (input.panCard?.trim()) {
      userUpdates.panCard = encryptPii(input.panCard.toUpperCase());
      userUpdates.panHash = blindIndexPii(input.panCard);
    }

    const dbSession = await mongoose.startSession();
    try {
      dbSession.startTransaction();
      // Sequential writes inside transaction (never Promise.all with same session).
      await userRepository.updateFields(user._id, userUpdates, dbSession);
      const registrationId = await registrationRepository.upsertInTransaction(
        existingReg ? existingReg._id : null,
        {
          sessionId,
          userId: user._id,
          selectedDate: selectedDateTime,
          couponId: validatedCouponId,
          originalPrice,
          discountedPrice,
          paymentStatus: existingReg ? existingReg.paymentStatus : "Pending",
        },
        dbSession
      );
      if (validatedCouponId && !existingReg) {
        await couponRepository.incrementUsage(validatedCouponId, dbSession);
      }
      await dbSession.commitTransaction();

      // Asynchronous email notification (non-blocking).
      sendEmail(
        user.email,
        existingReg
          ? "Session Rescheduled — A.F.E"
          : "Session Registered — A.F.E",
        sessionRegistrationTemplate({
          userName: user.firstname || "Member",
          sessionTitle: session.title,
          selectedDate: formatDateTime(selectedDateTime),
          discountedPrice,
          isRescheduled: Boolean(existingReg),
        })
      ).catch((err) => console.error("[REGISTRATION_EMAIL_ERR]", err));

      return {
        isRescheduled: Boolean(existingReg),
        data: {
          registrationId,
          sessionId,
          selectedDate: selectedDateTime.toISOString(),
          originalPrice,
          discountedPrice,
          amountSaved: Number((originalPrice - discountedPrice).toFixed(2)),
        },
      };
    } catch (err) {
      if (dbSession.inTransaction()) await dbSession.abortTransaction();
      throw err;
    } finally {
      await dbSession.endSession();
    }
  },

  async updatePaymentStatus(
    registrationId: string,
    paymentStatus: "Pending" | "Paid" | "Failed"
  ) {
    await connectToDatabase();
    const updated = await registrationRepository.updatePaymentStatus(
      registrationId,
      paymentStatus
    );
    if (!updated) throw new NotFoundError("Registration not found.");
    return updated;
  },
};
