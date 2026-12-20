import { Types, type ClientSession } from "mongoose";
import { TokenModel } from "@/server/models/token.model";

export const tokenRepository = {
  async upsertToken(
    userId: string,
    tokenHash: string,
    purpose: "verify" | "reset",
    session?: ClientSession
  ): Promise<void> {
    await TokenModel.findOneAndUpdate(
      { userId: new Types.ObjectId(userId), purpose },
      { $set: { token: tokenHash, createdAt: new Date() } },
      { upsert: true, ...(session ? { session } : {}) }
    );
  },

  async findByToken(tokenHash: string, rawTokenFallback?: string) {
    const candidates = rawTokenFallback ? [tokenHash, rawTokenFallback] : [tokenHash];
    return TokenModel.findOne({ token: { $in: candidates } }).lean();
  },

  async deleteById(id: Types.ObjectId, session?: ClientSession): Promise<void> {
    await TokenModel.deleteOne({ _id: id }, session ? { session } : undefined);
  },

  async deleteAllByUser(userId: string, session?: ClientSession): Promise<void> {
    await TokenModel.deleteMany(
      { userId: new Types.ObjectId(userId) },
      session ? { session } : undefined
    );
  },
};
