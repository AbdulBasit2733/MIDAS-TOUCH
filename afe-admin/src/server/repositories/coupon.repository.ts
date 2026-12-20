import { isValidObjectId, Types, type ClientSession } from "mongoose";
import { CouponModel, type ICoupon } from "@/server/models/coupon.model";

export interface CouponDTO {
  _id: string;
  adminId: string;
  name: string;
  code: string;
  discount: number;
  expiryDate: string;
  isActive: boolean;
  usageCount: number;
  maxUsage: number | null;
  createdAt?: string;
}

export function toCouponDTO(doc: ICoupon): CouponDTO {
  return {
    _id: String(doc._id),
    adminId: String(doc.adminId),
    name: doc.name,
    code: doc.code,
    discount: doc.discount,
    expiryDate: new Date(doc.expiryDate).toISOString(),
    isActive: Boolean(doc.isActive),
    usageCount: doc.usageCount ?? 0,
    maxUsage: doc.maxUsage ?? null,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : undefined,
  };
}

export const couponRepository = {
  async listByAdmin(adminId: string): Promise<CouponDTO[]> {
    const docs = await CouponModel.find({ adminId: new Types.ObjectId(adminId) })
      .sort({ createdAt: -1 })
      .lean();
    return docs.map(toCouponDTO);
  },

  async findByIdScoped(id: string, adminId: string): Promise<CouponDTO | null> {
    if (!isValidObjectId(id)) return null;
    const doc = await CouponModel.findOne({
      _id: new Types.ObjectId(id),
      adminId: new Types.ObjectId(adminId),
    }).lean();
    return doc ? toCouponDTO(doc) : null;
  },

  async findByCodeScoped(code: string, adminId: string): Promise<CouponDTO | null> {
    const doc = await CouponModel.findOne({
      code: code.trim().toUpperCase(),
      adminId: new Types.ObjectId(adminId),
    }).lean();
    return doc ? toCouponDTO(doc) : null;
  },

  async create(data: {
    adminId: string;
    name: string;
    code: string;
    discount: number;
    expiryDate: Date;
    maxUsage: number | null;
    isActive: boolean;
  }): Promise<CouponDTO> {
    const doc = await CouponModel.create({
      ...data,
      code: data.code.trim().toUpperCase(),
      adminId: new Types.ObjectId(data.adminId),
      createdBy: new Types.ObjectId(data.adminId),
      createdByModel: "ADMIN",
    });
    return toCouponDTO(doc.toObject());
  },

  async updateScoped(
    id: string,
    adminId: string,
    data: Partial<{
      name: string;
      code: string;
      discount: number;
      expiryDate: Date;
      maxUsage: number | null;
      isActive: boolean;
    }>
  ): Promise<CouponDTO | null> {
    if (!isValidObjectId(id)) return null;
    const payload = { ...data };
    if (payload.code) payload.code = payload.code.trim().toUpperCase();
    const updated = await CouponModel.findOneAndUpdate(
      { _id: new Types.ObjectId(id), adminId: new Types.ObjectId(adminId) },
      { $set: payload },
      { new: true, runValidators: true }
    ).lean();
    return updated ? toCouponDTO(updated) : null;
  },

  async deleteScoped(id: string, adminId: string): Promise<boolean> {
    if (!isValidObjectId(id)) return false;
    const deleted = await CouponModel.findOneAndDelete({
      _id: new Types.ObjectId(id),
      adminId: new Types.ObjectId(adminId),
    });
    return Boolean(deleted);
  },

  async incrementUsage(id: string, session?: ClientSession): Promise<void> {
    await CouponModel.updateOne(
      { _id: new Types.ObjectId(id) },
      { $inc: { usageCount: 1 } },
      session ? { session } : undefined
    );
  },
};
