import { apiSlice } from "@/src/store/api";
import type { ApiResponse, PaginatedApiResponse } from "@/src/types/common";
import type {
  RegisteredSession,
  RegisterSessionPayload,
  Session,
  SessionQueryParams,
} from "@/src/types/session";

export const sessionApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSessions: builder.query<PaginatedApiResponse<Session>, SessionQueryParams>({
      query: ({ page = 1, limit = 15, search, sessionType, mode, date }) => {
        const params: Record<string, string | number> = { page, limit };
        if (search?.trim()) params.search = search.trim();
        if (sessionType) params.sessionType = sessionType;
        if (mode) params.mode = mode;
        if (date) params.date = date;

        return {
          url: "/sessions/all-sessions",
          method: "GET",
          params,
        };
      },
      providesTags: ["Session"],
    }),
    getSessionById: builder.query<ApiResponse<Session>, string>({
      query: (id) => ({
        url: `/sessions/session/${id}`,
        method: "GET",
      }),
      providesTags: (_res, _err, id) => [{ type: "Session", id }],
    }),
    getRegisteredSessions: builder.query<ApiResponse<RegisteredSession[]>, void>({
      query: () => ({
        url: "/users/user-registered-sessions",
        method: "GET",
      }),
      providesTags: ["RegisteredSession"],
    }),
    registerSession: builder.mutation<
      ApiResponse<RegisteredSession>,
      RegisterSessionPayload
    >({
      query: ({ sessionId, formData }) => ({
        url: `/forms/register-session/${sessionId}`,
        method: "POST",
        body: { formData },
      }),
      invalidatesTags: ["Session", "RegisteredSession", "User"],
    }),
  }),
});

export const {
  useGetSessionsQuery,
  useGetSessionByIdQuery,
  useGetRegisteredSessionsQuery,
  useRegisterSessionMutation,
} = sessionApi;
