import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IInsurance {
  type: string;
  companyName: string;
}

export interface IInvestment {
  investmentType: string;
  amount: number;
}

export interface IUser {
  _id: Types.ObjectId;
  adminId: Types.ObjectId;
  firstname: string;
  lastname: string;
  profilePic?: string;
  dob: Date;
  gender: "Male" | "Female" | "Other";
  isVerified: boolean;
  email: string;
  password: string;
  country: string;
  phone: string;
  occupation: string;
  city: string;
  address: string;
  income: number;
  netWorth: number;
  aadharCard?: string;
  panCard?: string;
  aadharHash?: string;
  panHash?: string;
  insurances: IInsurance[];
  investments: IInvestment[];
  creator_id: Types.ObjectId;
  createdByModel?: "Admin" | "User";
  deleteToken?: string | null;
  deleteTokenExpiry?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const UserSchema = new Schema<IUser>(
  {
    adminId: { type: Schema.Types.ObjectId, ref: "Admin", required: true, index: true },
    firstname: { type: String, required: true, trim: true },
    lastname: { type: String, required: true, trim: true },
    profilePic: {
      type: String,
      default: "",
      required: false,
    },
    dob: { type: Date, required: true },
    gender: { type: String, enum: ["Male", "Female", "Other"], required: true },
    isVerified: { type: Boolean, default: false, index: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    country: { type: String, trim: true, default: "" },
    phone: { type: String, trim: true, default: "" },
    occupation: { type: String, trim: true, default: "" },
    city: { type: String, trim: true, default: "" },
    address: { type: String, trim: true, default: "" },
    income: { type: Number, default: 0 },
    netWorth: { type: Number, default: 0 },
    aadharCard: { type: String, trim: true, unique: true, sparse: true },
    panCard: { type: String, trim: true, unique: true, sparse: true },
    aadharHash: { type: String, unique: true, sparse: true },
    panHash: { type: String, unique: true, sparse: true },
    insurances: [
      {
        type: { type: String, trim: true },
        companyName: { type: String, trim: true },
      },
    ],
    investments: [
      {
        investmentType: { type: String, trim: true },
        amount: { type: Number, default: 0 },
      },
    ],
    creator_id: { type: Schema.Types.ObjectId, required: true },
    createdByModel: { type: String, enum: ["Admin", "User"] },
    deleteToken: { type: String, default: null },
    deleteTokenExpiry: { type: Date, default: null },
  },
  { collection: "users", timestamps: true }
);

UserSchema.index({ adminId: 1, createdAt: -1 });
UserSchema.index({ deleteToken: 1 }, { sparse: true });

export const UserModel: Model<IUser> =
  (models.User as Model<IUser>) || model<IUser>("User", UserSchema);
