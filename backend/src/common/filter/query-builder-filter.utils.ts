import { ObjectLiteral, SelectQueryBuilder } from 'typeorm';
import {
  SearchParamsRule,
  QuerySmartSearchField,
  FilterConfig,
  QueryFilterConfig,
  FilterResult,
  QueryParams,
  PaginationConfig,
  PaginationMeta,
} from './filter.types';

const DEFAULT_PAGINATION: Required<PaginationConfig> = {
  defaultLimit: 20,
  maxLimit: 50,
  defaultPage: 1,
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function filterQueryBuilder<T extends object>(
  queryBuilder: SelectQueryBuilder<T>,
  query: QueryParams,
  config: QueryFilterConfig,
): Promise<FilterResult<T>> {
  const alias = queryBuilder.alias;
  const appliedFilters: Record<string, unknown> = {};

  if (query.search && config.smartSearch) {
    applySmartSearch(queryBuilder, query.search, config.smartSearch, alias);
  }

  if (config.filters) {
    applyFilters(queryBuilder, query, config.filters, alias, appliedFilters);
  }

  if (config.sort) {
    applySorting(queryBuilder, query, config.sort, alias);
  }

  const paginationConfig = { ...DEFAULT_PAGINATION, ...config.pagination };
  const { page, limit, skip } = calculatePagination(query, paginationConfig);

  queryBuilder.skip(skip).take(limit);

  const [data, totalItems] = await queryBuilder.getManyAndCount();

  return {
    data,
    meta: buildPaginationMeta(totalItems, page, limit),
    appliedFilters:
      Object.keys(appliedFilters).length > 0 ? appliedFilters : undefined,
    searchQuery: query.search,
  };
}

function applySmartSearch<T extends ObjectLiteral>(
  queryBuilder: SelectQueryBuilder<T>,
  searchValue: string,
  fields: QuerySmartSearchField[],
  baseAlias: string,
): void {
  const searchConditions: string[] = [];
  const searchParams: Record<string, unknown> = {};

  fields.forEach((field, index) => {
    const fieldAlias = field.overrideAlias
      ? field.alias
      : `${baseAlias}.${field.alias}`;
    const paramKey = `search_${index}`;
    const transformedValue = field.transform
      ? field.transform(searchValue)
      : searchValue;

    if (field.isId) {
      const idValue = extractIdFromSearch(transformedValue as string);
      if (idValue !== null) {
        searchParams[paramKey] = idValue;
        searchConditions.push(`${fieldAlias}::text = :${paramKey}`);
      }
    } else if (field.exactMatch) {
      searchParams[paramKey] = transformedValue;
      searchConditions.push(`${fieldAlias} ILIKE :${paramKey}`);
    } else {
      searchParams[paramKey] = `%${transformedValue as string}%`;
      searchConditions.push(`${fieldAlias} ILIKE :${paramKey}`);
    }
  });

  if (searchConditions.length > 0) {
    queryBuilder.andWhere(`(${searchConditions.join(' OR ')})`, searchParams);
  }
}

function extractIdFromSearch(searchValue: string): string | null {
  const clean = searchValue.startsWith('#')
    ? searchValue.slice(1)
    : searchValue;

  if (UUID_REGEX.test(clean)) return clean;

  return null;
}

function applyFilters<T extends ObjectLiteral>(
  queryBuilder: SelectQueryBuilder<T>,
  query: QueryParams,
  filters: Record<string, FilterConfig>,
  baseAlias: string,
  appliedFilters: Record<string, unknown>,
): void {
  for (const [filterKey, filterConfig] of Object.entries(filters)) {
    const queryValue = query[filterKey];

    if (!shouldApplyFilter(queryValue, filterConfig)) continue;

    const transformedValue = filterConfig.transform
      ? filterConfig.transform(queryValue)
      : queryValue;

    if (filterConfig.validation && !filterConfig.validation(transformedValue)) {
      continue;
    }

    const fieldAlias = filterConfig.overrideAlias
      ? filterConfig.alias
      : `${baseAlias}.${filterConfig.alias}`;

    applyFilter(
      queryBuilder,
      fieldAlias,
      filterConfig.rule,
      transformedValue,
      filterKey,
    );

    appliedFilters[filterKey] = transformedValue;
  }
}

function shouldApplyFilter(value: unknown, config: FilterConfig): boolean {
  if (config.required) {
    return value !== undefined && value !== null && value !== '';
  }
  return value !== undefined && value !== null && value !== '';
}

function applyFilter<T extends ObjectLiteral>(
  queryBuilder: SelectQueryBuilder<T>,
  fieldPath: string,
  rule: SearchParamsRule,
  value: unknown,
  valueKey: string,
): void {
  const paramKey = `filter_${valueKey}`;

  switch (rule) {
    case SearchParamsRule.EQUALS:
      queryBuilder.andWhere(`${fieldPath} = :${paramKey}`, {
        [paramKey]: value,
      });
      break;

    case SearchParamsRule.NOT_EQUALS:
      queryBuilder.andWhere(`${fieldPath} != :${paramKey}`, {
        [paramKey]: value,
      });
      break;

    case SearchParamsRule.GREATER_THAN:
      queryBuilder.andWhere(`${fieldPath} > :${paramKey}`, {
        [paramKey]: value,
      });
      break;

    case SearchParamsRule.GREATER_THAN_OR_EQUALS:
      queryBuilder.andWhere(`${fieldPath} >= :${paramKey}`, {
        [paramKey]: value,
      });
      break;

    case SearchParamsRule.LESS_THAN:
      queryBuilder.andWhere(`${fieldPath} < :${paramKey}`, {
        [paramKey]: value,
      });
      break;

    case SearchParamsRule.LESS_THAN_OR_EQUALS:
      queryBuilder.andWhere(`${fieldPath} <= :${paramKey}`, {
        [paramKey]: value,
      });
      break;

    case SearchParamsRule.LIKE:
      queryBuilder.andWhere(`${fieldPath} ILIKE :${paramKey}`, {
        [paramKey]: `%${value as string}%`,
      });
      break;

    case SearchParamsRule.NOT_LIKE:
      queryBuilder.andWhere(`${fieldPath} NOT ILIKE :${paramKey}`, {
        [paramKey]: `%${value as string}%`,
      });
      break;

    case SearchParamsRule.STARTS_WITH:
      queryBuilder.andWhere(`${fieldPath} ILIKE :${paramKey}`, {
        [paramKey]: `${value as string}%`,
      });
      break;

    case SearchParamsRule.ENDS_WITH:
      queryBuilder.andWhere(`${fieldPath} ILIKE :${paramKey}`, {
        [paramKey]: `%${value as string}`,
      });
      break;

    case SearchParamsRule.IN: {
      const inValues = Array.isArray(value) ? value : [value];
      queryBuilder.andWhere(`${fieldPath} IN (:...${paramKey})`, {
        [paramKey]: inValues,
      });
      break;
    }

    case SearchParamsRule.NOT_IN: {
      const notInValues = Array.isArray(value) ? value : [value];
      queryBuilder.andWhere(`${fieldPath} NOT IN (:...${paramKey})`, {
        [paramKey]: notInValues,
      });
      break;
    }

    case SearchParamsRule.IS_NULL:
      queryBuilder.andWhere(`${fieldPath} IS NULL`);
      break;

    case SearchParamsRule.IS_NOT_NULL:
      queryBuilder.andWhere(`${fieldPath} IS NOT NULL`);
      break;

    case SearchParamsRule.BETWEEN:
      if (Array.isArray(value) && value.length === 2) {
        queryBuilder.andWhere(
          `${fieldPath} BETWEEN :${paramKey}Start AND :${paramKey}End`,
          {
            [`${paramKey}Start`]: value[0] as string,
            [`${paramKey}End`]: value[1] as string,
          },
        );
      }
      break;

    default:
      // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
      console.warn(`[queryFilter] Unsupported filter rule: ${rule}`);
  }
}

function applySorting<T extends ObjectLiteral>(
  queryBuilder: SelectQueryBuilder<T>,
  query: QueryParams,
  sortConfig: QueryFilterConfig['sort'],
  baseAlias: string,
): void {
  if (!sortConfig) return;

  let sortField = query.sortBy;
  let sortOrder: 'ASC' | 'DESC' =
    query.sortOrder?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  if (!sortField && sortConfig.default) {
    sortField = sortConfig.default.field;
    sortOrder = sortConfig.default.order;
  }

  if (!sortField || !sortConfig.allowed.includes(sortField)) return;

  const actualField = sortConfig.mapping?.[sortField] ?? sortField;
  const fieldPath = actualField.includes('.')
    ? actualField
    : `${baseAlias}.${actualField}`;

  queryBuilder.orderBy(fieldPath, sortOrder);
}

function calculatePagination(
  query: QueryParams,
  config: Required<PaginationConfig>,
): { page: number; limit: number; skip: number } {
  const page = Math.max(
    config.defaultPage,
    parseInt(query.page as never, 10) || config.defaultPage,
  );
  const limit = Math.min(
    config.maxLimit,
    Math.max(1, parseInt(query.limit as string, 10) || config.defaultLimit),
  );
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

function buildPaginationMeta(
  totalItems: number,
  page: number,
  limit: number,
): PaginationMeta {
  const totalPages = Math.ceil(totalItems / limit);

  return {
    totalItems,
    page,
    limit,
    totalPages,
    hasNext: page < totalPages,
    hasPrevious: page > 1,
  };
}

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}
