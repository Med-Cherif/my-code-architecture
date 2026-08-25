# 08 — Filtering and pagination

List endpoints are declarative. A service does not write `findAndCount`, build a
`where` object, or assemble a meta block — it describes what is filterable and
hands the repository to `filterWithFind`.

```ts
getAll(query: GetUsersDto) {
  return filterWithFind(
    this.userRepository,
    query as never,
    {
      filters: {
        status: { path: 'status', rule: SearchParamsRule.EQUALS },
        role: { path: 'role', rule: SearchParamsRule.EQUALS },
      },
      smartSearch: [
        { path: 'id', isId: true },
        { path: 'name' },
        { path: 'email' },
        { path: 'phone' },
      ],
      sort: {
        allowed: ['createdAt', 'name', 'email'],
        default: { field: 'createdAt', order: 'DESC' },
      },
    },
    { relations: { userPermissions: true } },
  );
}
```

The controller returns it **unwrapped**, because the helper already produces the
final shape:

```ts
@Get()
getAll(@Query() query: GetUsersDto) {
  return this.usersService.getAll(query);
}
```

```jsonc
{
  "data": [ ... ],
  "meta": {
    "totalItems": 42, "page": 1, "limit": 20,
    "totalPages": 3, "hasNext": true, "hasPrevious": false
  }
}
```

## The two helpers

`src/common/filter/` holds both:

| Helper | Backed by | Use when |
|---|---|---|
| `filterWithFind` | `repository.findAndCount` | the default — relations and nested paths |
| `filterQueryBuilder` | `SelectQueryBuilder` | you already need a query builder for joins, aggregates or raw SQL |

They take the same query params and return the same `FilterResult<T>`, so a
service can switch from one to the other without changing its callers.

## `filters`

Each entry maps a **query key** to a **column path** and a **rule**:

```ts
filters: {
  status:    { path: 'status',        rule: SearchParamsRule.EQUALS },
  companyId: { path: 'company.id',    rule: SearchParamsRule.EQUALS },
  minAmount: { path: 'amount',        rule: SearchParamsRule.GREATER_THAN_OR_EQUALS },
}
```

`path` is dot-notation and is expanded into a nested `where` object, so
`company.id` becomes `{ company: { id: value } }`.

A filter whose query value is absent, null or empty is skipped entirely — it does
not become `WHERE column IS NULL`.

`SearchParamsRule` covers `EQUALS`, `NOT_EQUALS`, the four comparisons, `LIKE` /
`NOT_LIKE` / `STARTS_WITH` / `ENDS_WITH`, `IN` / `NOT_IN`, `IS_NULL` /
`IS_NOT_NULL` and `BETWEEN`.

Optional `transform` and `validation` hooks run before the condition is built,
which is where a comma-separated string becomes an array, or an out-of-range
value gets dropped.

## `smartSearch`

One `?search=` box, OR-ed across several fields:

```ts
smartSearch: [
  { path: 'id', isId: true },
  { path: 'reference' },
  { path: 'customerName' },
]
```

Text fields match with `ILike('%value%')`, so search is case-insensitive.

`isId: true` is the useful part: it strips a leading `#`, tests the value against
a UUID regex, and only then matches the id column exactly. So a user can paste a
raw id, `#`-prefixed id, or a name into the same box and it does the right thing —
without a UUID cast error when the input is obviously a name.

Each search field produces its own complete `where` object, and TypeORM ORs the
array. That means the base filters are duplicated into every branch, which is
what keeps `status=active AND (name ILIKE ... OR email ILIKE ...)` correct.

## `sort`

```ts
sort: {
  allowed: ['createdAt', 'name', 'email'],
  default: { field: 'createdAt', order: 'DESC' },
  mapping: { customer: 'customerName' },
}
```

`allowed` is an **allowlist**, and it is the point: `?sortBy=` comes from the
client, and forwarding it straight into `order` lets a caller sort by any column,
including unindexed ones. A value not in the list is ignored and the default
applies.

`mapping` lets a public sort key differ from the column path.

## `pagination`

Defaults are `defaultLimit: 20`, `defaultPage: 1`. `PaginationDto` caps `limit`
at 50 through validation, which matters because it runs before the helper — a
client asking for `limit=100000` is rejected rather than served.

Override per endpoint when a listing genuinely needs different bounds:

```ts
pagination: { defaultLimit: 10, maxLimit: 25 }
```

## The query DTO

Extends `PaginationDto` and declares each filterable key:

```ts
export class GetUsersDto extends PaginationDto {
  @IsOptional() @IsString() search?: string;
  @IsOptional() @IsEnum(UserStatus) status?: UserStatus;
  @IsOptional() @IsEnum(UserRole) role?: UserRole;
}
```

Declaring them is not optional. The global pipe runs with `whitelist: true`, so
an undeclared query param is **stripped before the service ever sees it** — the
filter silently never applies. `PaginationDto` declares `sortBy` and `sortOrder`
for exactly this reason.

`query as never` at the call site bridges the DTO to the helper's looser
`QueryParams` index signature.

## Offset pagination, and its limits

`skip`/`take` gives totals and page numbers and supports jumping to page 7. Two
known weaknesses: `OFFSET 100000` makes Postgres walk 100,000 rows, and a row
inserted mid-paging can shift an item between pages.

Both are fine for admin listings. For an infinite feed or an export, use keyset
pagination (`WHERE createdAt < :cursor`) instead.

## Common mistakes

- Forgetting to declare a filter on the DTO — `whitelist` strips it and the
  filter never fires.
- Wrapping the result in `{ data: ... }` — it is already `{ data, meta }`.
- Omitting `allowed` from `sort`, or forwarding a raw client column name.
- Setting a filter to `undefined` by hand instead of letting the helper skip it.
- Reaching for `filterQueryBuilder` when `filterWithFind` would do — start with
  find, move only when you need joins or aggregates.
