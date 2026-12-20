import { apiSlice } from "@/src/store/api";
import type { ApiResponse, PaginatedApiResponse } from "@/src/types/common";
import type { Tutorial, TutorialQueryParams } from "@/src/types/tutorial";

export const tutorialApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getTutorials: builder.query<
      PaginatedApiResponse<Tutorial>,
      TutorialQueryParams
    >({
      query: ({
        page = 1,
        limit = 16,
        search,
        sortBy = "createdAt",
        sortOrder = "desc",
      }) => {
        const params: Record<string, string | number> = {
          page,
          limit,
          sortBy,
          sortOrder,
        };
        if (search?.trim()) params.search = search.trim();

        return {
          url: "/tutorials/user/all-tutorials",
          method: "GET",
          params,
        };
      },
      providesTags: ["Tutorial"],
    }),
    getTutorialById: builder.query<ApiResponse<Tutorial>, string>({
      query: (id) => ({
        url: `/tutorials/user/tutorial/${id}`,
        method: "GET",
      }),
      providesTags: (_res, _err, id) => [{ type: "Tutorial", id }],
    }),
  }),
});

export const { useGetTutorialsQuery, useGetTutorialByIdQuery } = tutorialApi;
