# 06 — Errors and responses

Two shapes: one for success, one for failure.

## Success

The **controller** wraps, the **service** returns raw.

```ts
// service — returns the entity, nothing else
async getDetails(options: FindOneOptions<User>) {
  const user = await this.userRepository.findOne(options);
  if (!user) throw new UserNotFoundException();
  return user;
}

// controller — wraps it
@Get(':id')
async getDetails(@Param('id', new ParseUUIDPipe()) id: string) {
  return {
    data: await this.usersService.getDetails({ where: { id } }),
  };
}
```

```jsonc
{ "data": { "id": "...", "name": "..." } }
```

Keeping the wrap in the controller means a service is reusable from another
service, a seed or a job without anyone having to unwrap an envelope that only
exists for HTTP.

## Lists are the exception

A paginated endpoint returns the result of `filterWithFind` **directly** — no
`{ data: ... }` wrap, because the helper already produces the full shape:

```ts
// service
getAll(query: GetUsersDto) {
  return filterWithFind(this.userRepository, query as never, { ... });
}

// controller — no wrap
@Get()
getAll(@Query() query: GetUsersDto) {
  return this.usersService.getAll(query);
}
```

```jsonc
{
  "data": [ ... ],
  "meta": {
    "totalItems": 42,
    "page": 1,
    "limit": 20,
    "totalPages": 3,
    "hasNext": true,
    "hasPrevious": false
  }
}
```

So the rule is: **`{ data }` everywhere, plus `meta` on lists.**

## Failure

```jsonc
{
  "statusCode": 409,
  "message": "Duplicate user fields detected",
  "errorCode": "USER_DUPLICATE_FIELDS",
  "details": { "duplicatedFields": ["email"] },
  "timestamp": "2026-08-25T10:30:00.000Z",
  "path": "/api/users",
  "requestId": "3f2a..."
}
```

### Why `errorCode` and not just `message`

- The message is English and written for developers.
- The client picks the wording, and can vary it per screen — the same
  `INSUFFICIENT_BALANCE` reads differently on checkout and on refund.
- Codes survive copy edits.

`ErrorCode` in `common/enums/error.enums.ts` **is a public API.** The frontend
switches on these exact strings. Adding a value is safe; renaming one breaks the
client silently, in whichever language the user is reading.

The `AUTH401` prefix is load-bearing: the frontend http client treats any code
starting with it as "do not attempt a token refresh", because refreshing cannot
fix a suspended or revoked account. A plain expired or invalid access token is
`UNAUTHORIZED`, which is the one 401 the client is allowed to refresh. Never give
a framework 401 an `AUTH401_*` code, or expired access tokens stop refreshing.

Errors Nest raises itself (unknown route, throttling, body too large) are mapped
by status in `GlobalExceptionFilter`: `ROUTE_NOT_FOUND`, `TOO_MANY_REQUESTS`,
`PAYLOAD_TOO_LARGE`, `FORBIDDEN`, `BAD_REQUEST`. Only real 5xx errors become
`INTERNAL_SERVER_ERROR`.

## `BaseException`

```ts
new BaseException(errorCode, message, statusCode, details?)
```

Nest ships `NotFoundException` and friends, but they carry only a status and a
message — not enough for a translated client, which needs to know *which*
not-found this was and often needs structured detail.

Subclasses are **zero-argument** wherever possible:

```ts
throw new UserNotFoundException();
throw new UserDuplicateFieldsException(['email', 'phone']);
```

One file per domain in `src/exceptions/`.

## `GlobalExceptionFilter`

Registered as `APP_FILTER` in `app.module.ts`. Writing this file and forgetting
to register it is a real mistake — it then sits there looking correct while Nest
uses its default handler and the `errorCode` never reaches the client.

Three branches, most specific first:

1. **`BaseException`** — deliberate domain error. Full envelope, logged at warn.
2. **`HttpException`** — raised by Nest itself. Given a synthetic `errorCode` so
   the client still has something stable to branch on.
3. **Anything else** — a bug. Logged with its stack; reported as a bare 500 with
   a generic message, because an internal one can leak table names, file paths or
   query fragments.

## Validation errors

`main.ts` gives the `ValidationPipe` an `exceptionFactory` that reshapes
class-validator output and wraps it in a `BaseException`:

```jsonc
{
  "statusCode": 400,
  "errorCode": "VALIDATION_BAD_REQUEST",
  "details": {
    "email": { "message": "email must be an email", "errorCode": "isEmail" }
  }
}
```

Keyed by field, so the client can do `details[fieldName]` and call
`form.setError` directly. Only the **first** constraint per field is reported —
four simultaneous complaints about one input is noise.

## Common mistakes

- Wrapping in the service instead of the controller. The service should be
  callable from a seed without unwrapping.
- Wrapping a paginated result — it is already `{ data, meta }`, so wrapping gives
  `{ data: { data, meta } }`.
- `throw new Error(...)` in a service. It becomes a 500 with no `errorCode`.
- Renaming an `ErrorCode` value. Silent client breakage.
- Putting an internal message in a 500 response.
- Reporting only the first duplicate field instead of all of them.
