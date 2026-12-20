import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./base-query";

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["User", "Session", "RegisteredSession", "Tutorial", "Coupon"],
  refetchOnReconnect: true,
  endpoints: () => ({}),
});

export default apiSlice;
