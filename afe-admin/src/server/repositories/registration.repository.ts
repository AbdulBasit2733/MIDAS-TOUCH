import { isValidObjectId, Types, type ClientSession } from "mongoose";
import { RegisteredSessionModel } from "@/server/models/registered-session.model";
import { toNumericPrice } from "@/lib/format";

export const registrationRepository = {
  async existsForSession(sessionId: string): Promise<boolean> {
    if (!isValidObjectId(sessionId)) return false;
    const exists = await RegisteredSessionModel.exists({
      sessionId: new Types.ObjectId(sessionId),
    });
    return Boolean(exists);
  },

  async findExisting(sessionId: string, userId: string) {
    return RegisteredSessionModel.findOne({
      sessionId: new Types.ObjectId(sessionId),
      userId: new Types.ObjectId(userId),
    }).lean();
  },

  async findWithin24Hours(userId: string, excludeSessionId: string, referenceDate: Date) {
    const start = new Date(referenceDate.getTime() - 24 * 60 * 60 * 1000);
    const end = new Date(referenceDate.getTime() + 24 * 60 * 60 * 1000);
    return RegisteredSessionModel.findOne({
      userId: new Types.ObjectId(userId),
      sessionId: { $ne: new Types.ObjectId(excludeSessionId) },
      selectedDate: { $gte: start, $lte: end },
    }).lean();
  },

  async hasAttendedNormalSession(userId: string, now: Date): Promise<boolean> {
    const rows = await RegisteredSessionModel.aggregate([
      {
        $match: {
          userId: new Types.ObjectId(userId),
          selectedDate: { $lte: now },
        },
      },
      {
        $lookup: {
          from: "sessions",
          localField: "sessionId",
          foreignField: "_id",
          as: "session",
        },
      },
      { $unwind: "$session" },
      { $match: { "session.sessionType": "NORMAL" } },
      { $limit: 1 },
    ]);
    return rows.length > 0;
  },

  async findByUserPopulated(userId: string) {
    if (!isValidObjectId(userId)) return [];
    const docs = await RegisteredSessionModel.find({
      userId: new Types.ObjectId(userId),
    })
      .populate("sessionId", "title sessionType mode price thumbnail")
      .sort({ createdAt: -1 })
      .lean();

    return docs.map((rs) => {
      const populated = rs.sessionId as unknown as {
        _id: Types.ObjectId;
        title: string;
        sessionType: string;
        mode: string;
        price: unknown;
        thumbnail?: string;
      } | null;
      const sessionInfo = populated
        ? {
            _id: String(populated._id),
            title: populated.title,
            sessionType: populated.sessionType,
            mode: populated.mode,
            price: toNumericPrice(populated.price),
            thumbnail: populated.thumbnail,
          }
        : null;

      return {
        _id: String(rs._id),
        sessionId: sessionInfo,
        // Backward-compat alias expected by A.F.E-App
        sessions: sessionInfo,
        userId: String(rs.userId),
        selectedDate: new Date(rs.selectedDate).toISOString(),
        couponId: rs.couponId ? String(rs.couponId) : null,
        originalPrice: toNumericPrice(rs.originalPrice),
        discountedPrice: toNumericPrice(rs.discountedPrice),
        paymentStatus: rs.paymentStatus,
        createdAt: rs.createdAt ? new Date(rs.createdAt).toISOString() : undefined,
      };
    });
  },

  async updatePaymentStatus(
    registrationId: string,
    paymentStatus: "Pending" | "Paid" | "Failed"
  ) {
    if (!isValidObjectId(registrationId)) return null;
    return RegisteredSessionModel.findByIdAndUpdate(
      registrationId,
      { $set: { paymentStatus } },
      { new: true }
    ).lean();
  },

  async deleteAllByUser(userId: string, session?: ClientSession): Promise<void> {
    await RegisteredSessionModel.deleteMany(
      { userId: new Types.ObjectId(userId) },
      session ? { session } : undefined
    );
  },

  async upsertInTransaction(
    existingId: Types.ObjectId | null,
    payload: {
      sessionId: string;
      userId: string;
      selectedDate: Date;
      couponId: string | null;
      originalPrice: number;
      discountedPrice: number;
      paymentStatus: "Pending" | "Paid" | "Failed";
    },
    dbSession: ClientSession
  ): Promise<string> {
    const data = {
      sessionId: new Types.ObjectId(payload.sessionId),
      userId: new Types.ObjectId(payload.userId),
      selectedDate: payload.selectedDate,
      couponId: payload.couponId ? new Types.ObjectId(payload.couponId) : null,
      originalPrice: payload.originalPrice,
      discountedPrice: payload.discountedPrice,
      paymentStatus: payload.paymentStatus,
    };

    if (existingId) {
      await RegisteredSessionModel.updateOne(
        { _id: existingId },
        { $set: data },
        { session: dbSession }
      );
      return String(existingId);
    }

    const [created] = await RegisteredSessionModel.create([data], { session: dbSession });
    return String(created._id);
  },
};
