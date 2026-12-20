export type Gender = "Male" | "Female" | "Other";

export interface Insurance {
  _id?: string;
  type: string;
  companyName: string;
}

export interface Investment {
  _id?: string;
  investmentType: string;
  amount: number;
}

export interface UserProfile {
  _id?: string;
  adminId?: string;
  firstname: string;
  lastname: string;
  email: string;
  dob: string;
  gender: Gender | string;
  phone?: string;
  country?: string;
  city?: string;
  occupation?: string;
  address?: string;
  profilePic?: string;
  income?: number;
  netWorth?: number;
  aadharCard?: string;
  panCard?: string;
  isVerified?: boolean;
  insurances: Insurance[];
  investments: Investment[];
  createdAt?: string;
  updatedAt?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  user: UserProfile;
}

export interface RegisterPayload {
  firstname: string;
  lastname: string;
  dob: string;
  gender: Gender;
  email: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface UserDetailsUpdatePayload {
  firstname?: string;
  lastname?: string;
  dob?: string;
  gender?: Gender;
  phone?: string;
  aadharCard?: string | null;
  panCard?: string | null;
  country?: string;
  city?: string;
  occupation?: string;
  address?: string;
  profilePic?: string;
  income?: number;
  netWorth?: number;
  insurances?: { type: string; companyName: string }[];
  investments?: { investmentType: string; amount: number }[];
}
