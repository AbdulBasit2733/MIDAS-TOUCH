import { apiSlice } from "@/src/store/api";
import type { ApiResponse } from "@/src/types/common";
import type {
  ForgotPasswordPayload,
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  UserProfile,
} from "@/src/types/user";

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    loginUser: builder.mutation<LoginResponse, LoginPayload>({
      query: (body) => ({
        url: "/users/login-user",
        method: "POST",
        body,
      }),
      invalidatesTags: ["User", "Session", "RegisteredSession", "Tutorial"],
    }),
    registerUser: builder.mutation<ApiResponse, RegisterPayload>({
      query: (body) => ({
        url: "/users/register-user",
        method: "POST",
        body,
      }),
    }),
    forgotPassword: builder.mutation<ApiResponse, ForgotPasswordPayload>({
      query: (body) => ({
        url: "/users/forgot-password",
        method: "POST",
        body,
      }),
    }),
    checkUserAuth: builder.query<ApiResponse<UserProfile>, void>({
      query: () => "/users/auth/user-auth",
      providesTags: ["User"],
    }),
    deleteMyAccount: builder.mutation<ApiResponse, void>({
      query: () => ({
        url: "/users/delete-my-account",
        method: "DELETE",
      }),
    }),
  }),
});

export const {
  useLoginUserMutation,
  useRegisterUserMutation,
  useForgotPasswordMutation,
  useLazyCheckUserAuthQuery,
  useDeleteMyAccountMutation,
} = authApi;
