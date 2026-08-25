export enum SearchParamsRule {
  EQUALS = 'EQUALS',
  NOT_EQUALS = 'NOT_EQUALS',
  GREATER_THAN = 'GREATER_THAN',
  GREATER_THAN_OR_EQUALS = 'GREATER_THAN_OR_EQUALS',
  LESS_THAN = 'LESS_THAN',
  LESS_THAN_OR_EQUALS = 'LESS_THAN_OR_EQUALS',
  LIKE = 'LIKE',
  NOT_LIKE = 'NOT_LIKE',
  IN = 'IN',
  NOT_IN = 'NOT_IN',
  IS_NULL = 'IS_NULL',
  IS_NOT_NULL = 'IS_NOT_NULL',
  BETWEEN = 'BETWEEN',
  STARTS_WITH = 'STARTS_WITH',
  ENDS_WITH = 'ENDS_WITH',
}

export interface QuerySmartSearchField {
  alias: string;
  overrideAlias?: boolean;
  isId?: boolean;
  weight?: number;
  exactMatch?: boolean;
  transform?: (value: unknown) => unknown;
}

export interface FilterConfig {
  alias: string;
  rule: SearchParamsRule;
  overrideAlias?: boolean;
  transform?: (value: unknown) => unknown;
  required?: boolean;
  validation?: (value: unknown) => boolean;
}

export interface SortConfig {
  allowed: string[];
  default?: {
    field: string;
    order: 'ASC' | 'DESC';
  };
  mapping?: Record<string, string>;
}

export interface PaginationConfig {
  defaultLimit?: number;
  maxLimit?: number;
  defaultPage?: number;
}

export interface QueryFilterConfig {
  smartSearch?: QuerySmartSearchField[];
  filters?: Record<string, FilterConfig>;
  sort?: SortConfig;
  pagination?: PaginationConfig;
}

export interface PaginationMeta {
  totalItems: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface FilterResult<T> {
  data: T[];
  meta: PaginationMeta;
  appliedFilters?: Record<string, any>;
  searchQuery?: string;
}

export interface QueryParams extends Record<
  string,
  string | number | boolean | undefined | string[]
> {
  search?: string;
  page?: string | number;
  limit?: string | number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface FindFilterConfigFilter {
  path: string;
  rule: SearchParamsRule;
  transform?: (value: unknown) => unknown;
  required?: boolean;
  validation?: (value: unknown) => boolean;
}

export interface FindSmartSearchField {
  path: string;
  isId?: boolean;
  weight?: number;
  exactMatch?: boolean;
  transform?: (value: unknown) => unknown;
}

export interface FindFilterConfig {
  smartSearch?: FindSmartSearchField[];
  filters?: Record<string, FindFilterConfigFilter>;
  sort?: SortConfig;
  pagination?: PaginationConfig;
  where?: Record<string, unknown>;
}
