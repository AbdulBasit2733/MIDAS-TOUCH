import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IToken {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  token: string;
  purpose?: "verify" | "reset";
  createdAt: Date;
}

const TokenSchema = new Schema<IToken>(
  {
    userId: { type: Schema.Types.ObjectId, required: true, index: true },
    token: { type: String, required: true, index: true },
    purpose: { type: String, enum: ["verify", "reset"], default: "verify" },
    createdAt: {
      type: Date,
      default: Date.now,
      expires: 15 * 60,
    },
  },
  { collection: "tokens" }
);

export const TokenModel: Model<IToken> =
  (models.Token as Model<IToken>) || model<IToken>("Token", TokenSchema);
