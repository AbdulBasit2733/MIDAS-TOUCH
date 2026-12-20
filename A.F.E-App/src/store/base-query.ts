import {
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { ENV } from "@/src/config/env";
import { clearToken, getToken } from "@/src/utils/token";
import { logoutState } from "@/src/store/slices/auth.slice";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: ENV.API_BASE_URL,
  timeout: 15000,
  prepareHeaders: async (headers) => {
    headers.set("Accept", "application/json");
    const token = await getToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

const PUBLIC_AUTH_PATHS = new Set([
  "/users/login-user",
  "/users/register-user",
  "/users/forgot-password",
]);

function extractUrlPath(args: string | FetchArgs): string {
  const url = typeof args === "string" ? args : args.url;
  return url.split("?")[0];
}

export const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);
  const path = extractUrlPath(args);

  if (result.error?.status === 401 && !PUBLIC_AUTH_PATHS.has(path)) {
    await clearToken();
    api.dispatch(logoutState());
  }

  return result;
};
