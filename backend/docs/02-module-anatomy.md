# 02 — Module anatomy

```
<module>/
  <module>.module.ts        wiring
  <module>.controller.ts    HTTP surface. THIN.
  <module>.service.ts       all the logic
  dto/                      request shapes + validation
  docs/<module>.swagger.ts  one Api<Action>() decorator per handler
  README.md
```

Add `guards/`, `strategies/`, `decorators/` or `interfaces/` only where a module
needs them — `auth/` and `permissions/` do, `users/` does not.

## The module file

```ts
@Module({
  imports: [TypeOrmModule.forFeature([User]), SessionModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
```

**Register only the repositories this module owns.** That scoping is the point:
`UsersService` cannot inject an Order repository and quietly reach into another
module's tables, where its invariants do not apply.

To use another module's data, import that **module** and inject its **service**.
See `payments/` calling `OrdersService.transitionTo`.

Export a service only if another module actually needs it.

## Controllers are thin

One delegation per method. No business logic, no repository access.

```ts
@Get(':id')
@ApiGetUserDetails()
@Permissions(PermissionType.USERS_VIEW)
async getDetails(@Param('id', new ParseUUIDPipe()) id: string) {
  return {
    data: await this.usersService.getDetails({
      where: { id },
      relations: { userPermissions: true },
    }),
  };
}
```

Rules:

- **Wrap in the controller, return raw from the service:**
  `return { data: await this.service.getDetails(...) }`. Paginated endpoints are
  the exception — return the `filterWithFind` result unwrapped.
- **`ParseUUIDPipe` on every id param**, so a malformed id is a clean 400 rather
  than a Postgres cast error surfacing as a 500.
- **`@Permissions()` per route** — `view` for reads, `edit` for writes. Not per
  controller: reading and writing rarely need the same permission.
- **Specific routes before generic ones.** Matching is top-down, so a `@Get(':id')`
  above `@Get('stats')` swallows `/users/stats` and tries to parse "stats" as a
  UUID. Same for `@Patch(':id')` above `@Patch(':id/suspend')`.
- **One Swagger decorator per handler**, imported from `docs/` — `@ApiGetUsers()`,
  `@ApiCreateUser()`. See below.

Keeping controllers thin is what lets the logic be reused from a seed, a job or
another service — and lets services be tested without HTTP.

## Services own the invariants

Four idioms, all visible in `users.service.ts`:

**`getDetails(options: FindOneOptions<T>)` — the fetch-or-throw primitive.**
Every method that needs the record calls it. Taking raw options rather than an id
lets the caller choose scoping and relations, so one method serves "by id", "by
id within this tenant" and "by id with relations" instead of three variants that
each must remember to throw.

**Parallel uniqueness checks, reporting every clash.** Sequential checks return
the first conflict only, so the user fixes one field, resubmits, and is told
about the next.

**`create()` then `save()` — never `save(dto)`.** `save` with a partial object
writes nulls over columns the DTO omitted. Merging onto the loaded entity
(`repository.create({ ...user, ...dto })`) leaves absent fields untouched, which
is what PATCH means.

**Soft delete via `entity.softRemove()`**, returning the entity. Hard-deleting a
user orphans their orders and breaks the audit trail.

**List methods return `filterWithFind(...)`** rather than hand-rolling
`findAndCount`. See `08-filtering-and-pagination.md`.

## DTOs

See `07-validation-and-dto.md`. In short: derive the update DTO from the create
one, extend `PaginationDto` for queries, and never accept a value the server can
determine itself.

## `docs/<module>.swagger.ts`

**One exported decorator per handler**, composed with `applyDecorators`:

```ts
export function ApiLogin() {
  return applyDecorators(
    ApiOperation({ summary: 'Login', description: '...' }),

    ApiBody({ type: LoginDto }),

    ApiOkResponse({
      description: 'Authentication successful.',
      example: { data: { access_token: '', refresh_token: '' } },
    }),

    ApiUnauthorizedResponse({ description: 'Invalid email or password.' }),
  );
}
```

The controller then reads as one line of documentation per route:

```ts
@Post('login')
@ApiLogin()
async login(@Body() dto: LoginDto) { ... }
```

Naming is `Api<Action><Resource>` matching the handler: `ApiGetUsers`,
`ApiCreateUser`, `ApiSuspendUser`.

Six inline `@ApiResponse` blocks above every handler outweigh the code they
describe and stop being maintained. Extracting them keeps both the controller and
the documentation readable, and puts the description next to the module that
raises the errors.

## Common mistakes

- Business logic in a controller.
- Registering another module's repository instead of importing its service.
- `@Get(':id')` declared above `@Get('stats')`.
- Missing `ParseUUIDPipe`, turning a bad id into a 500.
- `save(dto)` instead of load-merge-save.
- Wrapping in the service instead of the controller.
- Wrapping a paginated result, producing `{ data: { data, meta } }`.
- Exporting every service by default — export what is actually consumed.
