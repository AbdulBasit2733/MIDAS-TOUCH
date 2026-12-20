import type { Insurance, Investment } from "./user";

export type SessionType = "NORMAL" | "DDFPL";
export type SessionMode = "Online" | "Offline";
export type PaymentStatus = "Pending" | "Paid" | "Failed";

export interface MongoDecimal {
  $numberDecimal?: string;
}

export interface Session {
  _id: string;
  title: string;
  description: string;
  sessionType: SessionType;
  mode: SessionMode;
  price: number | string | MongoDecimal;
  thumbnail: string;
  dateTimes: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface SessionQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sessionType?: SessionType;
  mode?: SessionMode;
  date?: string;
}

export interface PopulatedSessionRef {
  _id: string;
  title?: string;
  description?: string;
  sessionType?: SessionType;
  mode?: SessionMode;
  price?: number | string | MongoDecimal;
  thumbnail?: string;
  dateTimes?: string[];
}

export interface RegisteredSession {
  _id: string;
  userId?: string;
  sessionId: string | PopulatedSessionRef;
  sessions?: PopulatedSessionRef;
  selectedDate: string;
  paymentStatus: PaymentStatus;
  originalPrice?: number;
  discountedPrice?: number;
  couponId?: string | null;
  phone?: string;
  income?: number;
  netWorth?: number;
  insurances?: Insurance[];
  investments?: Investment[];
  createdAt?: string;
  updatedAt?: string;
}

export interface RegisterSessionPayload {
  sessionId: string;
  formData: {
    income: number;
    netWorth: number;
    aadharCard?: string | null;
    panCard?: string | null;
    phone: string;
    insurances: { type: string; companyName: string }[];
    investments: { investmentType: string; amount: number }[];
    selectedDate: string;
    couponId?: string | null;
    originalPrice?: number;
    discountedPrice?: number;
  };
}
