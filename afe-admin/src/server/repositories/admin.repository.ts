import type { ClientSession } from "mongoose";
import { AdminModel, type IAdmin } from "@/server/models/admin.model";

export interface SafeAdmin {
  _id: string;
  username: string;
  role: "ADMIN" | "USER";
  firstname?: string;
  lastname?: string;
  dob?: string;
  gender?: string;
  profilePic?: string;
  mobileno?: string;
  email: string;
  isVerified: boolean;
}

export function toSafeAdmin(admin: Omit<IAdmin, "password"> & { password?: string }): SafeAdmin {
  return {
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
    isVerified: Boolean(admin.isVerified),
  };
}

export const adminRepository = {
  async findSafeById(id: string): Promise<SafeAdmin | null> {
    const doc = await AdminModel.findById(id).select("-password").lean();
    return doc ? toSafeAdmin(doc) : null;
  },

  async findByIdWithPassword(id: string): Promise<IAdmin | null> {
    return AdminModel.findById(id).lean();
  },

  async findByEmail(email: string): Promise<IAdmin | null> {
    return AdminModel.findOne({ email: email.toLowerCase().trim() }).lean();
  },

  async findFirstAdmin(): Promise<SafeAdmin | null> {
    const doc = await AdminModel.findOne().select("-password").lean();
    return doc ? toSafeAdmin(doc) : null;
  },

  async create(
    data: Pick<IAdmin, "username" | "email" | "password" | "role">,
    session?: ClientSession
  ): Promise<SafeAdmin> {
    const [created] = await AdminModel.create([data], session ? { session } : undefined);
    return toSafeAdmin(created.toObject());
  },

  async updateProfile(
    id: string,
    updates: Partial<
      Pick<IAdmin, "username" | "firstname" | "lastname" | "dob" | "gender" | "profilePic" | "mobileno">
    >
  ): Promise<SafeAdmin | null> {
    const updated = await AdminModel.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .select("-password")
      .lean();
    return updated ? toSafeAdmin(updated) : null;
  },

  async updatePassword(
    id: string,
    hashedPassword: string,
    session?: ClientSession
  ): Promise<void> {
    await AdminModel.updateOne(
      { _id: id },
      { $set: { password: hashedPassword } },
      session ? { session } : undefined
    );
  },

  async markVerified(id: string, session?: ClientSession): Promise<void> {
    await AdminModel.updateOne(
      { _id: id },
      { $set: { isVerified: true } },
      session ? { session } : undefined
    );
  },
};
