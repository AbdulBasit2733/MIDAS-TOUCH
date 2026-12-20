import { Platform } from "react-native";

const DEFAULT_BACKEND_URL =
  Platform.OS === "android" ? "http://10.0.2.2:3000" : "http://localhost:3000";

function stripTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

function normalizeDevHost(url: string): string {
  const clean = stripTrailingSlash(url);
  // On Android emulators, localhost/127.0.0.1 refers to the emulator itself, not the host PC.
  if (__DEV__ && Platform.OS === "android") {
    return clean.replace(/^(https?:\/\/)(localhost|127\.0\.0\.1)(?=[:/]|$)/i, "$110.0.2.2");
  }
  return clean;
}

const rawBackendUrl = process.env.EXPO_PUBLIC_BACKEND_URL?.trim() || DEFAULT_BACKEND_URL;
const rawLegalBaseUrl = process.env.EXPO_PUBLIC_LEGAL_BASE_URL?.trim() || rawBackendUrl;

const backendUrl = normalizeDevHost(rawBackendUrl);
const legalBaseUrl = normalizeDevHost(rawLegalBaseUrl);

export const ENV = {
  BACKEND_URL: backendUrl,
  API_BASE_URL: `${backendUrl}/api/v1`,
  LEGAL_BASE_URL: legalBaseUrl,
  PRIVACY_URL: `${legalBaseUrl}/privacy`,
  TERMS_URL: `${legalBaseUrl}/terms`,
  WEB_DELETE_ACCOUNT_URL: `${legalBaseUrl}/user/delete-account`,
} as const;
