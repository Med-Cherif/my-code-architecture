# Backend — reference structure

A NestJS API whose job is **to be read**. Every convention is expressed once,
correctly, with a `README.md` in each meaningful folder and longer guides in
`docs/`.

Domain: auth, users, orders, payments — enough to show a CRUD module, a state
machine, transactions, money handling and real RBAC without inventing a product.

## Stack

| Concern | Choice |
|---|---|
| Framework | NestJS 11, TypeScript 5.7 |
| List endpoints | declarative `filterWithFind` / `filterQueryBuilder` |
| Database | PostgreSQL + TypeORM 0.3 |
| DTO validation | class-validator + class-transformer |
| Env validation | zod |
| Auth | passport-jwt, argon2, session-backed refresh rotation |
| Docs | Swagger (`/docs`) + Scalar (`/reference`) |
| Logging | winston, with request correlation |

## Run

```bash
npm install
cp .env.example .env          # fill in DB credentials and three token secrets
npm run migration:run
npm run seed
npm run start:dev
```

Then open `http://localhost:3000/docs` or `/reference`.

`npm run seed` creates the owner from `OWNER_EMAIL` / `OWNER_PASSWORD`, the
permission catalogue, and a few orders.

The environment is validated by zod at boot, so a missing variable crashes
immediately and lists every problem at once:

```
Invalid environment configuration:
  - DB_HOST: Invalid input: expected string, received undefined
  - ACCESS_TOKEN_SECRET: Invalid input: expected string, received undefined
```

## Layout

Single app, flat `src/`. No `apps/` + `libs/`, no `modules/` wrapper.

```
src/
  config/       zod env validation + typed ConfigService
  database/     data-source (CLI + DI) + DatabaseModule
  entity/       TypeORM entities
  migrations/   schema history
  seed/         bootstrap data
  exceptions/   BaseException + one file per domain
  logging/      winston + the global exception filter
  swagger/      Swagger + Scalar setup
  common/       DTOs, enums, filter, middlewares, utils

  auth/         who is this request from
  permissions/  what may they do  <- the real access boundary
  session/      session lifecycle
  users/        THE REFERENCE MODULE - read this first
  orders/       state machine + transactions
  payments/     money, row locking, cross-module calls
  _template/    copy to start a new module
```

## Where to start

1. `docs/01-architecture.md` — the shape and the layering rules.
2. `src/app.module.ts` — everything global is registered there, and **only** what
   is listed there actually runs.
3. `src/users/` — the reference module. README, then service, then controller.
4. `docs/05-rbac-roles-permissions.md` — the authorization model.
5. `src/_template/` — copy it and build something.

## Guides

| Guide | Topic |
|---|---|
| `docs/01-architecture.md` | Shape, layering, module boundaries |
| `docs/02-module-anatomy.md` | What each file in a module holds |
| `docs/03-database-and-migrations.md` | Entities, migrations, seeds, transactions |
| `docs/04-auth-sessions-devices.md` | Tokens, rotation, sessions |
| `docs/05-rbac-roles-permissions.md` | Roles, permissions, the guard |
| `docs/06-errors-and-responses.md` | The `{ data }` / `{ data, meta }` shapes |
| `docs/07-validation-and-dto.md` | ValidationPipe and DTO patterns |
| `docs/08-filtering-and-pagination.md` | List endpoints |
| `docs/09-logging.md` | Correlation and redaction |
| `docs/10-adding-a-module.md` | Step-by-step checklist |

## Six conventions that explain most of the code

1. **Secure by default.** `JwtAuthGuard` is global; `@Public()` is the explicit,
   greppable opt-out — applied per route, never per controller.
2. **The controller wraps, the service returns raw.**
   `return { data: await this.service.getDetails(...) }`, while the service
   returns the entity. Paginated endpoints return `filterWithFind` unwrapped,
   because it already produces `{ data, meta }`.
3. **Errors carry a machine-readable `errorCode`.** The message is English for
   developers; the client picks the wording.
4. **`getDetails(options)` is the fetch-or-throw primitive** in every service,
   and the caller chooses scoping and relations.
5. **Money is `bigint` centimes**, never a float.
6. **Cross a module boundary through its service**, never its repository — the
   service is where the invariants live.

## Deliberately out of scope

Redis caching, BullMQ queues, JWT key rotation, S3 uploads, cron jobs and email
delivery. All exist in the projects this draws from and are worth copying when
needed, but they are product infrastructure rather than structural convention,
and each drags in an external dependency a reader should not need to install.

There is also no test suite beyond the Nest scaffolding, and no Docker setup.

## Related

`../frontend` consumes this API: the same `{ data }` / `{ data, meta }` shapes,
the same `errorCode` vocabulary, and the client-side mirror of this permission
model.
