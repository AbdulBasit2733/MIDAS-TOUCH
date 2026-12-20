import type { SortOrder } from "./common";

export interface Tutorial {
  _id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  videoUrl: string;
  createdBy?: "Admin" | "User";
  createdAt?: string;
  updatedAt?: string;
}

export interface TutorialQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: "createdAt" | "title";
  sortOrder?: SortOrder;
}
