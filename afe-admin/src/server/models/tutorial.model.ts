import { Schema, model, models, type Model, type Types } from "mongoose";

export interface ITutorial {
  _id: Types.ObjectId;
  adminId: Types.ObjectId;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  creator_id: Types.ObjectId;
  createdByModel?: "Admin" | "User";
  createdAt?: Date;
  updatedAt?: Date;
}

const TutorialSchema = new Schema<ITutorial>(
  {
    adminId: { type: Schema.Types.ObjectId, ref: "Admin", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    videoUrl: { type: String, required: true, trim: true },
    thumbnailUrl: { type: String, required: true, trim: true },
    creator_id: { type: Schema.Types.ObjectId, required: true },
    createdByModel: { type: String, enum: ["Admin", "User"], default: "Admin" },
  },
  {
    collection: "tutorials",
    timestamps: true,
  }
);

TutorialSchema.index({ adminId: 1, createdAt: -1 });

export const TutorialModel: Model<ITutorial> =
  (models.Tutorial as Model<ITutorial>) || model<ITutorial>("Tutorial", TutorialSchema);
