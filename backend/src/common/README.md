# `src/common/`

Cross-cutting building blocks. Nothing here knows about a specific domain.

| Folder | Holds |
|---|---|
| `dto/` | `PaginationDto`, `DateRangeFilterDto` — extended by feature query DTOs |
| `enums/` | Shared vocabularies, including `ErrorCode` |
| `filter/` | `filterWithFind`, `filterQueryBuilder`, `SearchParamsRule` |
| `middlewares/` | Request correlation and redacted logging |
| `utils/` | Pure functions: hashing, reference generation, error formatting |

## The response contract

Mirrored by the frontend in `frontend/src/common/interfaces/api.d.ts`.
**Change one, change both.**

```ts
{ data }          // single resource
{ data, meta }    // paginated list
```

The **controller** wraps:

```ts
return { data: await this.usersService.getDetails({ where: { id } }) };
```

The **service** returns raw — an entity, an array, a stats object — so it stays
callable from another service, a seed or a job without unwrapping an envelope
that only exists for HTTP.

Paginated endpoints are the exception. `filterWithFind` already returns
`{ data, meta }`, so the controller returns it unwrapped.

## `filter/`

Declarative list endpoints: a service describes what is filterable, searchable
and sortable, and the helper builds the `where`, the `order`, the pagination and
the `meta`. See `docs/08-filtering-and-pagination.md`.

## `ErrorCode` is a public API

The frontend switches on these exact strings to choose a translated message.
Renaming one breaks the client silently. Add freely; rename never.

The `AUTH401` prefix is load-bearing: the frontend http client treats any code
starting with it as "do not attempt a token refresh". A plain expired or
invalid access token is `UNAUTHORIZED`, which is the one 401 the client is
allowed to refresh. Never give a framework 401 an `AUTH401_*` code, or expired
access tokens stop refreshing.

## Redaction is not optional

`request-logging.middleware.ts` redacts by substring, so `newPassword`,
`confirmPassword` and `password_hash` are all caught. A login body contains a
plaintext password; logged verbatim it lands in the aggregator and in backups.
Err toward over-redaction.
