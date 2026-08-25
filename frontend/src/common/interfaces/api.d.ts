export interface ApiResponse<T = undefined> {
  data: T;
}

export interface PaginationMeta {
  totalItems: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface ApiPaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface ApiErrorResponse {
  statusCode: number;
  message: string;
  errorCode: string;
  details?: Record<string, unknown>;
  timestamp?: string;
  path?: string;
  requestId?: string;
}
