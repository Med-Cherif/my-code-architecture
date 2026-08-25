# `_template/`

Copy this folder, rename it, and replace `thing` / `Thing` throughout.

It is not routed and not imported by the app — it exists to be duplicated. It
does compile, which keeps it honest as the conventions evolve.

```
apis/keys.ts         query-key factory
apis/requests.ts     axios calls, no react-query
apis/queries.ts      the hooks components actually import
interfaces/*.d.ts    domain types and enums (import WITH the .d extension)
schemas/*.schema.ts  zod, messages as i18n keys
data/*.data.ts       static vocabularies (statuses, filter options)
utils/*.utils.ts     pure functions
components/          feature components
pages/               routed screens
hooks/               feature-specific hooks
```

## Checklist for a new feature

1. Copy `_template/` to `src/<feature>/`, rename `thing` to your noun.
2. Add routes in `src/App.tsx`, wrapped in `ProtectedRoute` (plus
   `PermissionRoute` if gated). Import the page with `lazy()`.
3. Add paths to `common/constants/pathnames.ts`. Never hardcode a URL anywhere else.
4. If it needs a sidebar link, add it to `common/data/nav.data.tsx` **with its
   `permissions`** — the sidebar filters itself using the same rule that guards
   the route, so the two cannot disagree.
5. Add any new permission to `permissions/interfaces/permission.d.ts` **and** the
   backend enum. Skipping the backend means offering something the server rejects.
6. Add every new i18n key to **both** `public/locales/en.json` and `ar.json`.
   Missing keys fall back to English silently.
7. Run `npm run build`. `noUnusedLocals` is on, so this catches a surprising
   amount.

Delete any subfolder you do not need — an empty `hooks/` folder is noise, not
structure.

See `docs/09-adding-a-module.md`.
