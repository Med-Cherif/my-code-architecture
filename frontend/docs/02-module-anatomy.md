# 02 — Module anatomy

Every feature folder uses the same subfolders. Not all are required; delete the
ones you do not need. An empty `hooks/` folder is noise, not structure.

```
<feature>/
  apis/         keys.ts · requests.ts · queries.ts     <- always exactly these three
  components/   feature UI
  pages/        routed screens
  interfaces/   <name>.d.ts   domain types + enums
  schemas/      <name>.schema.ts   zod
  data/         <name>.data.ts     static vocabularies
  utils/        <name>.utils.ts    pure functions
  hooks/        <name>.hooks.ts
  contexts/     only for multi-step flows that must share state across steps
  README.md
```

## File naming

| Kind | Pattern | Example |
|---|---|---|
| Component / page | `PascalCase.tsx` | `UserForm.tsx` |
| Everything else | `kebab-case.<kind>.ts` | `user-form.utils.ts` |
| Table columns | `<name>-columns.tsx` | `user-columns.tsx` |
| Types | `<name>.d.ts` | `user.d.ts` |

The `.<kind>.` suffix means a filename says what a file *is* without opening it,
and it keeps related files adjacent when sorted.

## Component nesting

Components for one screen nest under a folder named for that screen:

```
components/
  UserStatusBadge.tsx              used by several screens -> top level
  users-list/
    columns/
      user-columns.tsx
      UserActionsCell.tsx
```

Flat until it hurts. Once a screen owns more than two or three components, give
it a folder.

## The `.d.ts` enum convention

This is the one convention that looks wrong and is not. **Enums live in
`interfaces/*.d.ts` and are imported with an explicit `.d` extension:**

```ts
import { UserStatus } from "@/users/interfaces/user.d";   // runtime value
import type { User } from "@/users/interfaces/user";      // type only
```

### Why

`tsconfig.app.json` sets `erasableSyntaxOnly: true`, which forbids TypeScript
constructs that emit runtime code — including `enum` — in ordinary `.ts` files.
That rule does **not** apply to declaration files.

So a `.d.ts` is the escape hatch: TypeScript accepts the enum declaration there,
and because the import names the file explicitly, Vite resolves and transpiles it
like any other module, emitting the enum object at runtime.

### The trap

```ts
import { UserStatus } from "../interfaces/user";     // resolves to types only
                                                     // -> UserStatus is undefined at runtime
import { UserStatus } from "../interfaces/user.d";   // correct
```

Dropping `.d` fails silently: it type-checks, and the value is `undefined` when
the code runs. If a status comparison mysteriously never matches, check the
import first.

Rule: **values need `.d`, `import type` does not.**

## What goes where

**`data/` vs `utils/`** — `data/` is nouns (a list of statuses and their
colours). `utils/` is verbs (a function that maps a status to its config).

**`interfaces/` vs `schemas/`** — `interfaces/` describes what the API returns.
`schemas/` describes what a form accepts. They are usually different: a form has
`confirmPassword`, the API does not.

**`components/` vs `pages/`** — a page is routed and owns layout and queries; a
component is imported by a page. If it appears in `App.tsx`, it is a page.

## Common mistakes

- **Importing `requests.ts` from a component.** Skips the cache entirely. Always
  go through `queries.ts`.
- **Putting a shared component in a feature.** If two features import it, move it
  to `common/components/`.
- **Putting a single-feature component in `common/`.** The reverse mistake, and
  the reason `common/` folders become junk drawers. Wait until there is a second
  consumer.
- **Forgetting `.d` on an enum import.** Silent `undefined` at runtime.
- **A `types/` folder.** This project uses `interfaces/`. Pick one; do not have both.
