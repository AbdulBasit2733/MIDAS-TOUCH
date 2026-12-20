import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IRegisteredSession {
  _id: Types.ObjectId;
  sessionId: Types.ObjectId;
  userId: Types.ObjectId;
  selectedDate: Date;
  couponId: Types.ObjectId | null;
  originalPrice: Types.Decimal128 | number;
  discountedPrice: Types.Decimal128 | number;
  paymentStatus: "Pending" | "Paid" | "Failed";
  createdAt?: Date;
  updatedAt?: Date;
}

const RegisteredSessionSchema = new Schema<IRegisteredSession>(
  {
    sessionId: { type: Schema.Types.ObjectId, ref: "Session", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    selectedDate: { type: Date, required: true, index: true },
    couponId: { type: Schema.Types.ObjectId, ref: "Coupon", default: null },
    originalPrice: { type: Schema.Types.Decimal128, required: true, min: 0 },
    discountedPrice: { type: Schema.Types.Decimal128, required: true, min: 0 },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Failed"],
      default: "Pending",
      index: true,
    },
  },
  {
    collection: "registeredsessions",
    timestamps: true,
  }
);

RegisteredSessionSchema.index({ sessionId: 1, userId: 1 }, { unique: true });
RegisteredSessionSchema.index({ userId: 1, selectedDate: -1 });
RegisteredSessionSchema.index({ paymentStatus: 1, createdAt: -1 });

export const RegisteredSessionModel: Model<IRegisteredSession> =
  (models.RegisteredSession as Model<IRegisteredSession>) ||
  model<IRegisteredSession>("RegisteredSession", RegisteredSessionSchema);
