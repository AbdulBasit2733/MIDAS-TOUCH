import { Schema, model, models, type Model, type Types } from "mongoose";

export interface ISession {
  _id: Types.ObjectId;
  adminId: Types.ObjectId;
  title: string;
  description: string;
  mode: "Online" | "Offline";
  sessionType: "NORMAL" | "DDFPL";
  dateTimes: Date[];
  thumbnail: string;
  price: Types.Decimal128 | number;
  creator_id: Types.ObjectId;
  createdByModel: "Admin" | "User";
  createdAt?: Date;
  updatedAt?: Date;
}

const SessionSchema = new Schema<ISession>(
  {
    adminId: { type: Schema.Types.ObjectId, ref: "Admin", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    mode: { type: String, enum: ["Online", "Offline"], required: true, index: true },
    sessionType: {
      type: String,
      required: true,
      uppercase: true,
      enum: ["NORMAL", "DDFPL"],
      index: true,
    },
    dateTimes: {
      type: [Date],
      required: true,
      validate: {
        validator: (v: Date[]) => Array.isArray(v) && v.length >= 1 && v.length <= 3,
        message: "Session must have between 1 and 3 date/time slots",
      },
    },
    thumbnail: { type: String, required: true, trim: true },
    price: { type: Schema.Types.Decimal128, required: true, min: 0, index: true },
    creator_id: { type: Schema.Types.ObjectId, required: true },
    createdByModel: { type: String, enum: ["Admin", "User"], default: "Admin", required: true },
  },
  {
    collection: "sessions",
    timestamps: true,
  }
);

SessionSchema.index({ adminId: 1, createdAt: -1 });
SessionSchema.index({ mode: 1, sessionType: 1 });

export const SessionModel: Model<ISession> =
  (models.Session as Model<ISession>) || model<ISession>("Session", SessionSchema);
