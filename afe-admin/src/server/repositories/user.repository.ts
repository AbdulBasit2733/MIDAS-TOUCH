import { isValidObjectId, Types, type ClientSession } from "mongoose";
import { UserModel, type IUser } from "@/server/models/user.model";
import { maskAadhar, maskPan } from "@/lib/crypto";
import { escapeRegex } from "@/lib/regex";

export interface SafeUser {
  _id: string;
  adminId: string;
  firstname: string;
  lastname: string;
  profilePic: string;
  dob: string;
  gender: "Male" | "Female" | "Other";
  isVerified: boolean;
  email: string;
  country: string;
  phone: string;
  occupation: string;
  city: string;
  address: string;
  income: number;
  netWorth: number;
  aadharCard: string;
  panCard: string;
  insurances: { type: string; companyName: string }[];
  investments: { investmentType: string; amount: number }[];
  createdAt?: string;
}

export function toSafeUser(user: Partial<IUser> & { _id: Types.ObjectId }): SafeUser {
  return {
    _id: String(user._id),
    adminId: String(user.adminId ?? ""),
    firstname: user.firstname ?? "",
    lastname: user.lastname ?? "",
    profilePic: user.profilePic ?? "",
    dob: user.dob ? new Date(user.dob).toISOString() : "",
    gender: user.gender ?? "Other",
    isVerified: Boolean(user.isVerified),
    email: user.email ?? "",
    country: user.country ?? "",
    phone: user.phone ?? "",
    occupation: user.occupation ?? "",
    city: user.city ?? "",
    address: user.address ?? "",
    income: user.income ?? 0,
    netWorth: user.netWorth ?? 0,
    aadharCard: maskAadhar(user.aadharCard),
    panCard: maskPan(user.panCard),
    insurances: (user.insurances ?? []).map((i) => ({
      type: i.type,
      companyName: i.companyName,
    })),
    investments: (user.investments ?? []).map((i) => ({
      investmentType: i.investmentType,
      amount: i.amount,
    })),
    createdAt: user.createdAt ? new Date(user.createdAt).toISOString() : undefined,
  };
}

export const userRepository = {
  async findSafeById(id: string): Promise<SafeUser | null> {
    if (!isValidObjectId(id)) return null;
    const doc = await UserModel.findById(id)
      .select("-password -deleteToken -deleteTokenExpiry")
      .lean();
    return doc ? toSafeUser(doc) : null;
  },

  async findByIdRaw(id: string): Promise<IUser | null> {
    if (!isValidObjectId(id)) return null;
    return UserModel.findById(id).lean();
  },

  async findByEmail(email: string): Promise<IUser | null> {
    return UserModel.findOne({ email: email.toLowerCase().trim() }).lean();
  },

  async findByDeleteTokenHash(tokenHash: string): Promise<IUser | null> {
    return UserModel.findOne({
      deleteToken: tokenHash,
      deleteTokenExpiry: { $gt: new Date() },
    }).lean();
  },

  async findIdentityConflict(
    excludeUserId: string,
    hashes: { aadharHash?: string; panHash?: string; aadharCard?: string; panCard?: string }
  ): Promise<{ field: "aadharCard" | "panCard" } | null> {
    const clauses: Record<string, unknown>[] = [];
    if (hashes.aadharHash) clauses.push({ aadharHash: hashes.aadharHash });
    if (hashes.panHash) clauses.push({ panHash: hashes.panHash });
    if (hashes.aadharCard) clauses.push({ aadharCard: hashes.aadharCard });
    if (hashes.panCard) clauses.push({ panCard: hashes.panCard });
    if (clauses.length === 0) return null;

    const existing = await UserModel.findOne({
      _id: { $ne: new Types.ObjectId(excludeUserId) },
      $or: clauses,
    })
      .select("aadharHash panHash aadharCard panCard")
      .lean();
    if (!existing) return null;

    if (
      (hashes.aadharHash && existing.aadharHash === hashes.aadharHash) ||
      (hashes.aadharCard && existing.aadharCard === hashes.aadharCard)
    ) {
      return { field: "aadharCard" };
    }
    return { field: "panCard" };
  },

  async create(
    data: Omit<IUser, "_id" | "createdAt" | "updatedAt">,
    session?: ClientSession
  ): Promise<IUser> {
    const [doc] = await UserModel.create([data], session ? { session } : undefined);
    return doc.toObject();
  },

  async listPaginated(params: {
    adminId: string;
    search?: string;
    gender?: "Male" | "Female" | "Other";
    isVerified?: "true" | "false";
    city?: string;
    country?: string;
    sortBy: string;
    sortOrder: "asc" | "desc";
    page: number;
    limit: number;
  }) {
    const filter: Record<string, unknown> = { adminId: new Types.ObjectId(params.adminId) };

    if (params.search) {
      const rx = new RegExp(escapeRegex(params.search), "i");
      filter.$or = [
        { firstname: rx },
        { lastname: rx },
        { email: rx },
        { phone: rx },
      ];
    }
    if (params.gender) filter.gender = params.gender;
    if (params.isVerified !== undefined) filter.isVerified = params.isVerified === "true";
    if (params.city) filter.city = new RegExp(escapeRegex(params.city), "i");
    if (params.country) filter.country = new RegExp(escapeRegex(params.country), "i");

    const skip = (params.page - 1) * params.limit;
    const sortDir = params.sortOrder === "asc" ? 1 : -1;

    const [docs, total] = await Promise.all([
      UserModel.find(filter)
        .select("-password -deleteToken -deleteTokenExpiry")
        .sort({ [params.sortBy]: sortDir })
        .skip(skip)
        .limit(params.limit)
        .lean(),
      UserModel.countDocuments(filter),
    ]);

    return {
      users: docs.map((d) => toSafeUser(d)),
      total,
      totalPages: Math.ceil(total / params.limit),
    };
  },

  async findDetailForAdmin(adminId: string, userId: string) {
    if (!isValidObjectId(userId)) return null;
    const user = await UserModel.findOne({
      _id: new Types.ObjectId(userId),
      adminId: new Types.ObjectId(adminId),
    })
      .select("-password -deleteToken -deleteTokenExpiry")
      .lean();
    return user ? toSafeUser(user) : null;
  },

  async updateFields(
    id: string,
    updates: Record<string, unknown>,
    session?: ClientSession
  ): Promise<SafeUser | null> {
    const updated = await UserModel.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true, ...(session ? { session } : {}) }
    )
      .select("-password -deleteToken -deleteTokenExpiry")
      .lean();
    return updated ? toSafeUser(updated) : null;
  },

  async deleteById(id: string, session?: ClientSession): Promise<boolean> {
    const res = await UserModel.findByIdAndDelete(id, session ? { session } : undefined);
    return Boolean(res);
  },

  async exportWithRegistrations(adminId: string) {
    return UserModel.aggregate([
      { $match: { adminId: new Types.ObjectId(adminId) } },
      { $sort: { createdAt: -1 } },
      { $project: { password: 0, deleteToken: 0, deleteTokenExpiry: 0 } },
      {
        $lookup: {
          from: "registeredsessions",
          localField: "_id",
          foreignField: "userId",
          as: "registrations",
        },
      },
      {
        $lookup: {
          from: "sessions",
          localField: "registrations.sessionId",
          foreignField: "_id",
          as: "sessionDocs",
        },
      },
    ]);
  },
};
