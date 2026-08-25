# 01 — Architecture

## The shape

Flat, feature-first. There is no `modules/` or `features/` wrapper folder: a
feature is a top-level folder under `src/`, and `common/` is one more folder
beside them.

```
src/
  common/       shared by 2+ features
  layouts/      the two app shells
  auth/         \
  users/         |  features
  orders/        |
  payments/      |
  permissions/   |  (library only, no pages)
  profile/       |
  dashboard/    /
  _template/    copy-paste skeleton
```

Grouping by feature rather than by kind means a change is usually confined to one
folder. Adding a field to an order touches `orders/interfaces`,
`orders/schemas` and `orders/components` — all adjacent. In a
`components/ hooks/ types/ services/` layout the same change is scattered across
four directories.

## The dependency rule

```
feature  ->  common      always fine
feature  ->  feature     only with a reason, and a comment saying it
common   ->  feature     only for the guards (see below)
```

**`feature -> feature`.** Two exist, both commented where they occur:

- `payments/apis/queries.ts` imports `orderKeys`, because a refund invalidates
  the order it belongs to. Without it, an order screen still reads "paid" after
  the money went back.
- `dashboard/` imports several features, because a dashboard is by definition a
  view over them.

Anything else routes through `common/`.

**`common -> feature`: the guards are the deliberate exception.**

`common/components/guards/` imports from `profile`, `users` and `permissions`:

```ts
import { useGetProfileQuery } from "@/profile/apis/queries";
import { hasPermissionAccess } from "@/permissions/utils/permission.utils";
import { UserRole } from "@/users/interfaces/user.d";
```

That is a genuine inversion, and it is worth being honest about rather than
hiding. The alternatives are worse:

- *Move the guards into a feature* — then every feature imports from `users/` or
  `permissions/` to guard a route, which spreads the coupling instead of
  containing it.
- *Move the permission model into `common/`* — `permissions/` would become a
  folder with types and utils but no home, and the vocabulary would sit further
  from the code that owns it.
- *Inject the profile into each guard as a prop* — every call site then wires up
  the same query, and one that forgets silently renders as unauthorised.

So the coupling is concentrated in six small files that are, in practice, the
composition root for authorization. If you find yourself adding a **seventh**
`common -> feature` import, that is the signal the rule is being stretched —
stop and reconsider.

Everything else in `common/` is genuinely feature-agnostic, and should stay that
way.

## Layers within a feature

```
pages/        routed screens. Compose; do not fetch directly.
components/   feature UI. Owns dialogs, forms, badges, table columns.
apis/         the ONLY place that talks to the network.
schemas/      zod validation. Messages are i18n keys.
interfaces/   domain types + enums.
data/         static vocabularies (statuses, options).
utils/        pure functions.
hooks/        feature-specific behaviour.
```

A page never imports `requests.ts`. It imports `queries.ts`, which wraps the
requests in react-query. Skipping the hook means skipping the cache.

## State: three kinds, three homes

| Kind | Example | Home |
|---|---|---|
| Server state | users, orders, the profile | react-query |
| URL state | filters, page number | `useSearch` (query string) |
| Client state | is authed, theme, dialog open | zustand / local `useState` |

Most state bugs come from putting server state in the second or third bucket.
The current user is not copied into zustand; the auth store holds only `isAuth`
and `sessionStatus`.

Filters live in the URL rather than component state, which is what makes a
filtered listing shareable and back/forward-correct.

## Providers

`main.tsx` renders exactly one provider, `MainProvider`, which composes the rest.
Adding a provider never touches the entry file.

```
main.tsx
  MainProvider
    QueryClientProvider
      App
        RouterProvider
        Toaster
        LanguageDialog
```

## No backend integration

This app is a **reference for structure**, not a running demo. `requests.ts`
calls `httpClient.get("/users")` exactly as production code would, against
`VITE_API_URL`. There is no mock server and no fixture layer — that would make
the data layer mock-shaped, which is the opposite of the point.

`npm run dev` renders the shell, layouts and design system. Data-driven screens
will show their error state without an API, and that is expected.

## Further reading

| Guide | Topic |
|---|---|
| `02-module-anatomy.md` | What each folder holds, and the `.d.ts` enum convention |
| `03-data-layer.md` | The three-file api layer, keys, caching |
| `04-design-system.md` | Tokens, Base UI, component conventions |
| `05-forms-and-validation.md` | react-hook-form + zod + i18n error keys |
| `06-i18n-and-rtl.md` | Translations and Arabic |
| `07-auth-guards-permissions.md` | The three gates |
| `08-listing-pages.md` | The dominant page shape |
| `09-adding-a-module.md` | Step-by-step checklist |
