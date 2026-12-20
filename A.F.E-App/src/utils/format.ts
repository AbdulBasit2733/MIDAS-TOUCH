import { format, isValid, parseISO } from "date-fns";
import type { MongoDecimal, PopulatedSessionRef, RegisteredSession } from "@/src/types/session";

export function parsePrice(raw: number | string | MongoDecimal | null | undefined): number {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : 0;
  if (typeof raw === "string") {
    const n = Number.parseFloat(raw);
    return Number.isFinite(n) ? n : 0;
  }
  if (raw && typeof raw === "object" && "$numberDecimal" in raw && raw.$numberDecimal) {
    const n = Number.parseFloat(raw.$numberDecimal);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

export function formatCurrency(amount: number | string | MongoDecimal | null | undefined): string {
  const num = parsePrice(amount);
  if (num === 0) return "Free";
  return `₹${num.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

export function formatExactCurrency(amount: number | string | MongoDecimal | null | undefined): string {
  const num = parsePrice(amount);
  return `₹${num.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function formatDate(dateStr?: string | null, pattern = "MMM d, yyyy"): string {
  if (!dateStr) return "—";
  const parsed = parseISO(dateStr);
  const d = isValid(parsed) ? parsed : new Date(dateStr);
  if (!isValid(d)) return "—";
  return format(d, pattern);
}

export function formatDateTime(dateStr?: string | null): string {
  return formatDate(dateStr, "EEE, MMM d · h:mm a");
}

export function getInitials(firstname?: string | null, lastname?: string | null): string {
  const first = firstname?.trim()?.[0] ?? "";
  const last = lastname?.trim()?.[0] ?? "";
  const combined = `${first}${last}`.toUpperCase();
  return combined || "U";
}

export function maskAadhar(aadhar?: string | null): string {
  if (!aadhar) return "Not provided";
  const digits = aadhar.replace(/\D/g, "");
  if (digits.length < 4) return "••••";
  return `•••• •••• ${digits.slice(-4)}`;
}

export function maskPan(pan?: string | null): string {
  if (!pan) return "Not provided";
  const clean = pan.trim().toUpperCase();
  if (clean.length < 4) return "••••";
  return `••••••${clean.slice(-4)}`;
}

export function extractSessionId(reg: RegisteredSession): string {
  if (typeof reg.sessionId === "string") return reg.sessionId;
  return reg.sessionId?._id ?? reg.sessions?._id ?? "";
}

export function extractPopulatedSession(reg: RegisteredSession): PopulatedSessionRef | null {
  if (reg.sessionId && typeof reg.sessionId === "object") {
    return reg.sessionId;
  }
  return reg.sessions ?? null;
}

export function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /^[a-zA-Z0-9_-]{11}$/,
  ];
  for (const regex of patterns) {
    const match = url.match(regex);
    if (match?.[1]) return match[1];
    if (match?.[0] && match[0].length === 11) return match[0];
  }
  return null;
}

export function getApiErrorMessage(err: unknown, fallback = "Something went wrong. Please try again."): string {
  if (!err || typeof err !== "object") return fallback;
  const maybe = err as { data?: { message?: string }; message?: string; error?: string };
  if (maybe.data?.message && typeof maybe.data.message === "string") return maybe.data.message;
  if (maybe.message && typeof maybe.message === "string") return maybe.message;
  if (maybe.error && typeof maybe.error === "string") return maybe.error;
  return fallback;
}
