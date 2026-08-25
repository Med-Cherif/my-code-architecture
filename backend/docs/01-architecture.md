# 01 — Architecture

## The shape

A single NestJS app with a **flat `src/`**. No `apps/` + `libs/` monorepo, no
`modules/` wrapper folder: a module is a top-level folder under `src/`, and the
infrastructure folders sit beside them.

```
src/
  main.ts  app.module.ts

  config/       zod env validation + typed ConfigService
  database/     data-source + DatabaseModule
  entity/       TypeORM entities
  migrations/   schema history
  seed/         bootstrap data
  exceptions/   BaseException + one file per domain
  logging/      winston logger + global exception filter
  swagger/      Swagger + Scalar setup
  common/       DTOs, enums, filter (search + pagination), middlewares, utils

  auth/         who is this request from
  permissions/  what may they do
  session/      session lifecycle
  users/        THE REFERENCE MODULE
  orders/       state machine + transactions
  payments/     money, row locking, cross-module calls
  _template/    copy to start a new module
```

The reference projects this is drawn from used a Nest monorepo with a shared
`libs/`, and then duplicated half of that lib back into each app. Flattening
removes the duplication and the question of where a thing belongs.

## Module anatomy

```
<module>/
  <module>.module.ts       wiring
  <module>.controller.ts   HTTP surface. THIN.
  <module>.service.ts      all the logic
  dto/                     request shapes + validation
  docs/<module>.swagger.ts one Api<Action>() decorator per handler
```

Guards, strategies, decorators and interfaces get their own subfolder where a
module needs them (`auth/`, `permissions/`).

## Layering

```
Controller  ->  Service  ->  Repository
```

- **Controllers are thin.** One delegation per method. No business logic, no
  repository access. That way logic is reusable from a seed, a job, or another
  service, and controllers stay testable as plain functions.
- **Services own invariants.** Every rule about what an order may do lives in
  `OrdersService`, not spread across the endpoints that call it.
- **Repositories are scoped per module.** `TypeOrmModule.forFeature([Order])` in
  `OrdersModule` means only that module can inject an Order repository.

## Crossing a module boundary

Depend on the **service**, never the other module's repository.

```ts
// PaymentsModule
imports: [TypeOrmModule.forFeature([Payment]), OrdersModule]
```

`PaymentsService` injects `OrdersService` and calls `transitionTo(...)`.
Registering the Order repository here instead would let payments write order rows
directly, bypassing the state machine and the history record.

Entities are the exception: they are shared, because `Payment` references `Order`
and scoping them per module would create circular imports.

## What is registered globally

Everything cross-cutting is in `app.module.ts`, and **only** what is listed there
actually runs. In the reference projects a `GlobalExceptionFilter` and a
`ThrottlerModule` were both written and never wired — each looked correct in its
own file while doing nothing.

Guard order matters, because Nest runs `APP_GUARD`s in registration order:

| # | Guard | Question |
|---|---|---|
| 1 | `ThrottlerGuard` | too many requests? (cheapest — reject before touching the DB) |
| 2 | `JwtAuthGuard` | who are you? |
| 3 | `PermissionsGuard` | may you? (needs a user, so it must come after auth) |

Plus `GlobalExceptionFilter`, which turns every thrown error into the documented
error body.

## The contract with the frontend

Three things must stay in sync, and each is called out where it is defined:

| Backend | Frontend |
|---|---|
| the `{ data }` / `{ data, meta }` shape | `common/interfaces/api.d.ts` |
| `common/enums/error.enums.ts` | `common/interfaces/error.d.ts` |
| `permissions/permissions.constants.ts` | `permissions/interfaces/permission.d.ts` |

## Further reading

| Guide | Topic |
|---|---|
| `02-module-anatomy.md` | What each file in a module holds |
| `03-database-and-migrations.md` | Entities, migrations, seeds |
| `04-auth-sessions-devices.md` | Tokens, rotation, sessions |
| `05-rbac-roles-permissions.md` | Roles, permissions, the guard |
| `06-errors-and-responses.md` | The `{ data }` / `{ data, meta }` shapes |
| `07-validation-and-dto.md` | The ValidationPipe and DTO patterns |
| `08-filtering-and-pagination.md` | List endpoints |
| `09-logging.md` | Correlation and redaction |
| `10-adding-a-module.md` | Step-by-step checklist |
