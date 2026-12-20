export interface ApiResponse<T = undefined> {
  success: boolean;
  message: string;
  data?: T;
}

export interface PaginationMeta {
  total: number;
  page: number;
  pages: number;
  limit: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedApiResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: PaginationMeta;
}

export interface ApiErrorShape {
  status?: number;
  data?: {
    success?: boolean;
    message?: string;
    errors?: Record<string, string[]>;
  };
  error?: string;
}

export type SortOrder = "asc" | "desc";
