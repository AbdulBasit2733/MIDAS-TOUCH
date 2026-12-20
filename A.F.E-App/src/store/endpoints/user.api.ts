import { apiSlice } from "@/src/store/api";
import type { ApiResponse } from "@/src/types/common";
import type { UserDetailsUpdatePayload, UserProfile } from "@/src/types/user";

export const userApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getUserDetails: builder.query<ApiResponse<UserProfile>, void>({
      query: () => "/users/user-details",
      providesTags: ["User"],
    }),
    updateUserDetails: builder.mutation<
      ApiResponse<UserProfile>,
      UserDetailsUpdatePayload
    >({
      query: (body) => ({
        url: "/users/create-user-details",
        method: "POST",
        body,
      }),
      invalidatesTags: ["User"],
    }),
  }),
});

export const { useGetUserDetailsQuery, useUpdateUserDetailsMutation } = userApi;
