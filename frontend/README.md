# Frontend — reference structure

A React app whose job is **to be read**, not to be demoed. It is a complete,
type-checked expression of the conventions used across the reference projects,
with a `README.md` in every meaningful folder and longer guides in `docs/`.

Domain: auth, users, orders, payments — enough to show a listing, a detail page,
a form, a status workflow and a permission-gated action without inventing a
product.

## Stack

| Concern | Choice |
|---|---|
| Build | Vite 7, TypeScript 5.9 |
| UI | React 19, Base UI (`@base-ui/react`), Tailwind v4 (CSS-first) |
| Server state | TanStack Query v5 |
| HTTP | axios, with single-flight token refresh |
| Client state | zustand |
| Forms | react-hook-form + zod |
| Routing | react-router 7, `createBrowserRouter` |
| i18n | react-i18next, en + ar with RTL |

## Run

```bash
npm install
cp .env.example .env
npm run dev      # http://localhost:5173
npm run build    # tsc -b && vite build  <- the real check
npm run lint
```

**There is no backend integration.** `requests.ts` calls
`httpClient.get("/users")` exactly as production code would, against
`VITE_API_URL`. There is no mock server, because a mock layer would make the data
layer mock-shaped — which is the opposite of the point.

So `npm run dev` renders the shell, layouts, sidebar and design system; screens
that need data will show their error state. That is expected. **`npm run build`
is the check that matters** — `noUnusedLocals` is on, so it catches anything
half-wired.

## Layout

```
src/
  common/       shared by 2+ features (see common/README.md)
  layouts/      main + auth shells
  auth/         sign in, reset, session expiry
  users/        THE REFERENCE FEATURE - read this one first
  orders/       derived state in select(), nested resources, status history
  payments/     two filters, schema factory, cross-feature invalidation
  permissions/  the permission vocabulary and its evaluator
  profile/      the current user (every guard depends on it)
  dashboard/    a view over several features
  _template/    copy this to start a new feature
```

Flat and feature-first. No `modules/` wrapper: a feature is a top-level folder,
and `common/` is one more folder beside them.

## Where to start

1. `docs/01-architecture.md` — the shape and the dependency rules.
2. `src/users/` — read its README, then `apis/`, then `pages/Users.tsx`.
3. `docs/03-data-layer.md` — the three-file api layer.
4. `docs/07-auth-guards-permissions.md` — the three gates.
5. `src/_template/` — copy it and build something.

## Guides

| Guide | Topic |
|---|---|
| `docs/01-architecture.md` | Shape, layers, dependency rules, state ownership |
| `docs/02-module-anatomy.md` | Folder contents and the `.d.ts` enum convention |
| `docs/03-data-layer.md` | keys / requests / queries, caching, invalidation |
| `docs/04-design-system.md` | Tokens, Base UI, component conventions |
| `docs/05-forms-and-validation.md` | react-hook-form + zod + i18n error keys |
| `docs/06-i18n-and-rtl.md` | Translations, Arabic, logical properties |
| `docs/07-auth-guards-permissions.md` | Auth, permissions, guards |
| `docs/08-listing-pages.md` | The dominant page shape |
| `docs/09-adding-a-module.md` | Step-by-step checklist |

## Five conventions that explain most of the code

1. **Three files per feature api layer** — `keys.ts`, `requests.ts`,
   `queries.ts`. Components import only from `queries.ts`.
2. **Enums live in `interfaces/*.d.ts`** and are imported with the explicit `.d`
   extension. This is the escape hatch that lets runtime enums coexist with
   `erasableSyntaxOnly`. Dropping `.d` fails *silently*.
3. **Validation messages are i18n keys**, never prose. `FormMessage` translates
   anything starting with `errors.`.
4. **Toasts live at the call site**, not in mutation hooks.
5. **Guards hide UI; the server enforces access.** A client guard is a courtesy,
   never a security boundary.

## Related

The backend in `../backend` implements the matching API contract: the same
response envelope, the same `errorCode` vocabulary, and the server-side mirror of
this permission model.
