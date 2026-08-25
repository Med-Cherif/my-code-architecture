# code-structure

Two reference applications whose job is **to be read**.

Across the projects these draw from, a consistent house style exists — but only
as code. The one written record anywhere is a single `CLAUDE.md`; every other
README is an untouched Vite, Nx or Nest template. New work re-derives the
conventions by opening a mature repo and copying, which is how the same codebase
ends up with two versions of the same hook, a `common/` folder duplicated from a
shared lib, and query-key factories written three different ways.

This is that record: one frontend, one backend, each a complete and correct
expression of the conventions, with a `README.md` in every meaningful folder
explaining what belongs there and **why**, plus longer guides in `docs/`.

```
code-structure/
  frontend/   React 19 + Vite + Tailwind v4 + Base UI + TanStack Query
  backend/    NestJS 11 + TypeORM + PostgreSQL
```

Domain on both sides: **auth, users, orders, payments**. Enough to show a listing
page, a detail page, a form, a status workflow, money handling and real
permissions — without inventing a product.

## The two are not the same kind of thing

| | frontend | backend |
|---|---|---|
| Purpose | structure to read | structure to read **and run** |
| Runs against | nothing — no mock layer, on purpose | your local PostgreSQL |
| The real check | `npm run build` | `npm run start:dev` + `/docs` |

The frontend has **no mock server and no fixture layer**. `requests.ts` calls
`httpClient.get("/users")` exactly as production code would. A mock layer would
make the data layer mock-shaped, which is the opposite of the point. So
`npm run dev` renders the shell, layouts and design system, and data-driven
screens show their error state. `npm run build` is what proves the code is
coherent — `noUnusedLocals` is on, so nothing half-wired survives it.

The backend is real: migrations, seeds, a live database.

## Getting started

```bash
# backend
cd backend
npm install
cp .env.example .env        # DB credentials + three token secrets
npm run migration:run
npm run seed
npm run start:dev           # http://localhost:3000/docs

# frontend
cd ../frontend
npm install
cp .env.example .env
npm run build               # the check that matters
npm run dev                 # http://localhost:5173
```

## Reading order

If you have twenty minutes:

1. `frontend/docs/01-architecture.md` and `backend/docs/01-architecture.md`
2. `frontend/src/users/` — the reference feature
3. `backend/src/users/` — the reference module

If you are about to write something:

4. `frontend/docs/09-adding-a-module.md`
5. `backend/docs/10-adding-a-module.md`
6. Copy `_template/` on the relevant side

## The contract between them

Three things must stay in sync, and each is called out where it is defined:

| Concern | Backend | Frontend |
|---|---|---|
| Response shape | the controller `{ data }` wrap | `common/interfaces/api.d.ts` |
| Error vocabulary | `common/enums/error.enums.ts` | `common/interfaces/error.d.ts` |
| Permissions | `permissions/permissions.constants.ts` | `permissions/interfaces/permission.d.ts` |

A single resource is `{ data }`; a paginated list is `{ data, meta }`, where
`meta` carries `totalItems` / `page` / `limit` / `totalPages` / `hasNext` /
`hasPrevious`. Every error carries a stable `errorCode` that the client maps to a
translated message — the backend `message` field is English, written for
developers, and is never shown to a user.

Permissions are `"<resource>:<action>"` on both sides, and `edit` satisfies
`view` on both sides. The frontend guard hides the button; **the backend guard is
the actual boundary.**

## Conventions worth knowing before you read the code

**Frontend**

- Three files per feature api layer: `keys.ts`, `requests.ts`, `queries.ts`.
  Components import only from `queries.ts`.
- Enums live in `interfaces/*.d.ts` and are imported with the explicit `.d`
  extension. This is the escape hatch that lets runtime enums coexist with
  `erasableSyntaxOnly`; dropping `.d` fails *silently* at runtime.
- Validation messages are i18n keys, never prose.
- Toasts belong at the call site, not inside mutation hooks.

**Backend**

- Everything global is registered in `app.module.ts`. A filter or guard not
  listed there does nothing, however correct its own file looks.
- The controller wraps with `{ data }`; the service returns the raw entity.
  Paginated endpoints return `filterWithFind` unwrapped.
- List endpoints are declarative: describe the filters, search and sort, and
  `filterWithFind` builds the query and the `meta`.
- `getDetails(options)` is the fetch-or-throw primitive in every service.
- Money is `bigint` centimes, never a float.
- Cross a module boundary through its **service**, never its repository.

## What is deliberately absent

No Docker, no CI, and no test suite beyond the scaffolding the templates ship
with. On the backend: no Redis, queues, key rotation, S3 or email delivery.
These are all worth having, and several exist in the projects this draws from —
but they are product infrastructure rather than structural convention, and each
would add a dependency a reader should not need to install to read the code.

Each side lists its own omissions at the bottom of its README, with a pointer to
where a real implementation lives.
