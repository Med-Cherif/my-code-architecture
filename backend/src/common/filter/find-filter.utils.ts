import {
  Repository,
  ILike,
  Not,
  MoreThan,
  LessThan,
  MoreThanOrEqual,
  LessThanOrEqual,
  In,
  IsNull,
  Between,
  FindOptionsWhere,
  FindOptionsOrder,
  FindManyOptions,
  ObjectLiteral,
} from 'typeorm';
import {
  SearchParamsRule,
  FindSmartSearchField,
  FilterResult,
  QueryParams,
  PaginationConfig,
  PaginationMeta,
  FindFilterConfig,
  FindFilterConfigFilter,
} from './filter.types';

const DEFAULT_PAGINATION: Required<PaginationConfig> = {
  defaultLimit: 20,
  maxLimit: 10000,
  defaultPage: 1,
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function filterWithFind<T extends ObjectLiteral>(
  repository: Repository<T>,
  query: QueryParams,
  config: FindFilterConfig,
  options?: Omit<FindManyOptions<T>, 'where' | 'order' | 'skip' | 'take'>,
): Promise<FilterResult<T>> {
  const appliedFilters: Record<string, unknown> = {};

  const where = buildWhereConditions(query, config, appliedFilters);
  const order = buildOrderConditions(query, config);

  const paginationConfig = { ...DEFAULT_PAGINATION, ...config.pagination };
  const { page, limit, skip } = calculatePagination(query, paginationConfig);

  const [data, totalItems] = await repository.findAndCount({
    ...options,
    where,
    order: order as FindOptionsOrder<T>,
    skip,
    take: limit,
  });

  return {
    data,
    meta: buildPaginationMeta(totalItems, page, limit),
  };
}

function buildWhereConditions<T extends object>(
  query: QueryParams,
  config: FindFilterConfig,
  appliedFilters: Record<string, unknown>,
): FindOptionsWhere<T>[] {
  const baseConditions: Record<string, unknown> = deepClone(config.where ?? {});

  if (config.filters) {
    applyFilters(baseConditions, query, config.filters, appliedFilters);
  }

  if (query.search && config.smartSearch?.length) {
    return buildSmartSearchConditions(
      baseConditions,
      query.search,
      config.smartSearch,
    ) as FindOptionsWhere<T>[];
  }

  return [baseConditions] as FindOptionsWhere<T>[];
}

function applyFilters(
  baseConditions: Record<string, unknown>,
  query: QueryParams,
  filters: Record<string, FindFilterConfigFilter>,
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

    const filterCondition = createFilterCondition(
      filterConfig.rule,
      transformedValue,
    );

    if (filterCondition !== undefined) {
      setNestedProperty(baseConditions, filterConfig.path, filterCondition);
      appliedFilters[filterKey] = transformedValue;
    }
  }
}

function buildSmartSearchConditions(
  baseConditions: Record<string, unknown>,
  searchValue: string,
  searchFields: FindSmartSearchField[],
): Record<string, unknown>[] {
  const searchConditions: Record<string, unknown>[] = [];

  for (const field of searchFields) {
    const transformedValue = field.transform
      ? field.transform(searchValue)
      : searchValue;

    if (field.isId) {
      const idValue = extractIdFromSearch(transformedValue as string);
      if (idValue !== null) {
        const condition = deepClone(baseConditions);
        setNestedProperty(condition, field.path, idValue);
        searchConditions.push(condition);
      }
    } else {
      const condition = deepClone(baseConditions);

      const searchCondition = field.exactMatch
        ? ILike(transformedValue as string)
        : ILike(`%${transformedValue as string}%`);

      setNestedProperty(condition, field.path, searchCondition);

      searchConditions.push(condition);
    }
  }

  return searchConditions.length > 0 ? searchConditions : [baseConditions];
}

function createFilterCondition(
  rule: SearchParamsRule,
  value: unknown,
): unknown {
  switch (rule) {
    case SearchParamsRule.EQUALS:
      return value;

    case SearchParamsRule.NOT_EQUALS:
      return Not(value);

    case SearchParamsRule.GREATER_THAN:
      return MoreThan(value);

    case SearchParamsRule.GREATER_THAN_OR_EQUALS:
      return MoreThanOrEqual(value);

    case SearchParamsRule.LESS_THAN:
      return LessThan(value);

    case SearchParamsRule.LESS_THAN_OR_EQUALS:
      return LessThanOrEqual(value);

    case SearchParamsRule.LIKE:
      return ILike(`%${value as string}%`);

    case SearchParamsRule.NOT_LIKE:
      return Not(ILike(`%${value as string}%`));

    case SearchParamsRule.STARTS_WITH:
      return ILike(`${value as string}%`);

    case SearchParamsRule.ENDS_WITH:
      return ILike(`%${value as string}`);

    case SearchParamsRule.IN: {
      const inValues = Array.isArray(value) ? value : [value];
      return In(inValues);
    }

    case SearchParamsRule.NOT_IN: {
      const notInValues = Array.isArray(value) ? value : [value];
      return Not(In(notInValues));
    }

    case SearchParamsRule.IS_NULL:
      return IsNull();

    case SearchParamsRule.IS_NOT_NULL:
      return Not(IsNull());

    case SearchParamsRule.BETWEEN:
      if (Array.isArray(value) && value.length === 2) {
        return Between(value[0], value[1]);
      }
      return undefined;

    default:
      console.warn(`[findFilter] Unsupported filter rule: ${rule as string}`);
      return undefined;
  }
}

function buildOrderConditions(
  query: QueryParams,
  config: FindFilterConfig,
): Record<string, unknown> | undefined {
  if (!config.sort) return undefined;

  let sortField = query.sortBy;
  let sortOrder: 'ASC' | 'DESC' =
    query.sortOrder?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  if (!sortField && config.sort.default) {
    sortField = config.sort.default.field;
    sortOrder = config.sort.default.order;
  }

  if (!sortField || !config.sort.allowed.includes(sortField)) return undefined;

  const actualField = config.sort.mapping?.[sortField] ?? sortField;
  const order: Record<string, unknown> = {};
  setNestedProperty(order, actualField, sortOrder);
  return order;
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

function extractIdFromSearch(searchValue: string): string | null {
  const clean = searchValue.startsWith('#')
    ? searchValue.slice(1)
    : searchValue;

  if (UUID_REGEX.test(clean)) return clean;

  return null;
}

function shouldApplyFilter(
  value: unknown,
  config: FindFilterConfigFilter,
): boolean {
  if (config.required) {
    return value !== undefined && value !== null && value !== '';
  }
  return value !== undefined && value !== null && value !== '';
}

function setNestedProperty(
  obj: Record<string, unknown>,
  path: string,
  value: unknown,
): void {
  const keys = path.split('.');
  let current = obj;

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (typeof current[key] !== 'object' || current[key] === null) {
      current[key] = {};
    }
    current = current[key] as Record<string, unknown>;
  }

  current[keys[keys.length - 1]] = value;
}

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}
