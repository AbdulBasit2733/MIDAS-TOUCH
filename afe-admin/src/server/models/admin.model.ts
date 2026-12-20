import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IAdmin {
  _id: Types.ObjectId;
  username: string;
  role: "ADMIN" | "USER";
  firstname?: string;
  lastname?: string;
  dob?: string;
  gender?: string;
  profilePic?: string;
  mobileno?: string;
  email: string;
  password: string;
  isVerified: boolean;
}

const AdminSchema = new Schema<IAdmin>(
  {
    username: { type: String, required: true, trim: true },
    role: { type: String, default: "ADMIN", enum: ["ADMIN", "USER"], required: true },
    firstname: { type: String, trim: true },
    lastname: { type: String, trim: true },
    dob: { type: String },
    gender: { type: String },
    profilePic: { type: String },
    mobileno: { type: String },
    email: { type: String, unique: true, required: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    isVerified: { type: Boolean, default: false },
  },
  { collection: "admins" }
);

export const AdminModel: Model<IAdmin> =
  (models.Admin as Model<IAdmin>) || model<IAdmin>("Admin", AdminSchema);
