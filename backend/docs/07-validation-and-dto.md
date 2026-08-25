# 07 — Validation and DTOs

**class-validator for DTOs, zod for the environment.** Two libraries, and the
split is deliberate: class-validator is decorator-based and integrates with
Nest's pipe and Swagger metadata; zod is better at coercing the flat string map
that is `process.env`.

## The global ValidationPipe

In `main.ts`. Four options, each doing real work:

```ts
new ValidationPipe({
  whitelist: true,
  transform: true,
  stopAtFirstError: false,
  exceptionFactory: (errors) =>
    new ValidationBadRequestException('Validation failed', handleBadRequestErrors(errors)),
})
```

**`whitelist: true`** strips any property not declared on the DTO. This is the
security-relevant one: without it a client can POST
`{ "email": "...", "role": "owner" }` and mass-assign a field the DTO never
intended to accept.

**`transform: true`** turns the plain body into an instance of the DTO class,
which is what makes `@Type(() => Number)` run. Query params arrive as strings; with
transform off, every numeric `@IsInt` on a query DTO fails on valid input.

**`stopAtFirstError: false`** reports every failing field, so a form can mark all
its invalid inputs in one round trip.

**`exceptionFactory`** reshapes the output and wraps it in a `BaseException`, so
validation errors carry an `errorCode` like every other error. See
`06-errors-and-responses.md`.

## DTO patterns

### Derive, do not rewrite

```ts
export class UpdateUserDto extends PartialType(
  OmitType(CreateUserDto, ['password'] as const),
) {}
```

A hand-copied update DTO drifts — a field added to create gets forgotten here and
the two silently disagree.

**Import both from `@nestjs/swagger`, not `@nestjs/mapped-types`.** Only the
swagger versions carry `@ApiProperty` metadata across; with the other, the
generated docs come out empty.

### Query DTOs extend `PaginationDto`

```ts
export class GetUsersDto extends PaginationDto {
  @IsOptional() @IsString() search?: string;
  @IsOptional() @IsEnum(UserStatus) status?: UserStatus;
}
```

So `page` / `limit` / `sortOrder` are declared and validated once.

### Nested objects need TWO decorators

```ts
@ValidateNested({ each: true })
@Type(() => CreateOrderItemDto)
items: CreateOrderItemDto[];
```

`@ValidateNested` tells class-validator to descend into the elements; `@Type`
tells class-transformer what to instantiate them as. **Without `@Type` the
elements stay plain objects, carry no validation metadata, and the nested rules
are silently skipped** — the array looks validated but is not. This is the single
easiest validation bug to ship.

For arrays of primitives, `{ each: true }` on the validator is enough:

```ts
@IsEnum(PermissionType, { each: true })
permissions: PermissionType[];
```

### Never accept a computed value

`CreateOrderDto` has no `totalAmount`. Accepting one from the client is a
price-tampering vector; it is derived from the items server-side.

The same applies to anything the server knows better: a user id, a tenant id, a
status. If the server can determine it, the DTO must not accept it.

### Money is an integer

```ts
@IsInt({ message: 'amount must be an integer number of centimes' })
@Min(1)
amount: number;
```

`@IsInt` rejects `12.50` outright, keeping floating point out of the one place it
does the most damage.

Bounds that depend on runtime state — "at most the remaining refundable balance" —
cannot live in a DTO. They belong in the service, under a row lock. See
`payments/README.md`.

### Password rules go on create and reset, never on login

Validating login against current policy locks out every user whose existing
password predates a tightening, with no way to reach the reset flow. Login
validates against what is **stored**.

## Messages

Written in English for developers, and phrased as the rule, not the failure:
`'limit cannot exceed 50'`, not `'invalid limit'`. They end up in the `details`
object and in logs, and the client normally shows its own translated text keyed
off `errorCode` instead.

## Environment validation

`config/environment.validation.ts` — a zod schema, wired via
`ConfigModule.forRoot({ validate: validateEnvironment })`.

It runs **once at boot** and lists every problem at once:

```
Invalid environment configuration:
  - DB_HOST: Invalid input: expected string, received undefined
  - ACCESS_TOKEN_SECRET: Invalid input: expected string, received undefined
```

A typo in a production `.env` should crash on deploy, not produce a 500 three
hours later when some code path finally reads it.

Nest uses the schema's **return value** as the config source, so the coerced
values (numbers, not strings) are what the app sees.

`AppConfigService` then wraps it: `configService.accessTokenSecret` does not
compile if misspelled, where `configService.get('ACCES_TOKEN_SECRET')` compiles
and returns undefined. Nothing else in the app touches `process.env`.

## Common mistakes

- `whitelist: false` — mass assignment.
- `transform: false` — every numeric query param fails validation.
- `@ValidateNested` without `@Type` — nested rules silently skipped.
- Rewriting an update DTO by hand instead of deriving it.
- Importing mapped types from `@nestjs/mapped-types` — empty Swagger.
- Accepting a total, a status or a user id from the client.
- Password strength rules on the login DTO.
- Reading `process.env` directly instead of injecting `AppConfigService`.
