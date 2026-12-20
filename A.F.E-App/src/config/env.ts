const DEFAULT_BACKEND_URL = "http://10.0.2.2:3000";

function stripTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

const rawBackendUrl = process.env.EXPO_PUBLIC_BACKEND_URL?.trim() || DEFAULT_BACKEND_URL;
const rawLegalBaseUrl = process.env.EXPO_PUBLIC_LEGAL_BASE_URL?.trim() || rawBackendUrl;

export const ENV = {
  BACKEND_URL: stripTrailingSlash(rawBackendUrl),
  API_BASE_URL: `${stripTrailingSlash(rawBackendUrl)}/api/v1`,
  LEGAL_BASE_URL: stripTrailingSlash(rawLegalBaseUrl),
  PRIVACY_URL: `${stripTrailingSlash(rawLegalBaseUrl)}/privacy`,
  TERMS_URL: `${stripTrailingSlash(rawLegalBaseUrl)}/terms`,
  WEB_DELETE_ACCOUNT_URL: `${stripTrailingSlash(rawLegalBaseUrl)}/user/delete-account`,
} as const;
