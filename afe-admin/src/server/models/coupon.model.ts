import { Schema, model, models, type Model, type Types } from "mongoose";

export interface ICoupon {
  _id: Types.ObjectId;
  adminId: Types.ObjectId;
  name: string;
  code: string;
  discount: number;
  expiryDate: Date;
  createdBy: Types.ObjectId;
  createdByModel: "ADMIN" | "USER";
  isActive: boolean;
  usageCount: number;
  maxUsage: number | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const CouponSchema = new Schema<ICoupon>(
  {
    adminId: { type: Schema.Types.ObjectId, ref: "Admin", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      minlength: 4,
      maxlength: 20,
      index: true,
    },
    discount: { type: Number, required: true, min: 1, max: 100 },
    expiryDate: { type: Date, required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, required: true },
    createdByModel: { type: String, enum: ["ADMIN", "USER"], default: "ADMIN", required: true },
    isActive: { type: Boolean, default: true, index: true },
    usageCount: { type: Number, default: 0, min: 0 },
    maxUsage: { type: Number, default: null, min: 1 },
  },
  {
    collection: "coupons",
    timestamps: true,
  }
);

CouponSchema.index({ code: 1, isActive: 1 });
CouponSchema.index({ adminId: 1, createdAt: -1 });

export const CouponModel: Model<ICoupon> =
  (models.Coupon as Model<ICoupon>) || model<ICoupon>("Coupon", CouponSchema);
