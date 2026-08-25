import type { ApiPaginatedResponse } from "@/common/interfaces/api";

export const defaultLimit = 20;

export const defaultPaginatedData: ApiPaginatedResponse<never> = {
  data: [],
  meta: {
    totalItems: 0,
    page: 1,
    limit: defaultLimit,
    totalPages: 1,
    hasNext: false,
    hasPrevious: false,
  },
};
