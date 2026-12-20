import { apiSlice } from "@/src/store/api";
import type { ApiResponse } from "@/src/types/common";
import type { Coupon } from "@/src/types/coupon";

export const couponApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCouponByCode: builder.query<ApiResponse<Coupon>, string>({
      query: (code) => ({
        url: "/coupons/get-coupon-by-code",
        method: "GET",
        params: { code: code.trim().toUpperCase() },
      }),
      providesTags: ["Coupon"],
    }),
  }),
});

export const { useLazyGetCouponByCodeQuery } = couponApi;
