# `users/`

Team members and their access. **The reference feature** — every other one is
this with the nouns swapped.

```
apis/{keys,requests,queries}.ts   the three-file data layer
components/                       feature components
  UserForm.tsx                    create + update in ONE component
  UserStatusBadge.tsx             status -> colour, in one place
  users-list/columns/             column defs + the actions cell
interfaces/user.d.ts              User, UserRole, UserStatus
schemas/user.schema.ts            zod, messages as i18n keys
pages/                            Users, CreateUser, UpdateUser, UserDetails
utils/user-form.utils.ts          server errors -> field errors
```

## Read in this order

1. `apis/keys.ts` — the key-factory shape every feature copies.
2. `apis/requests.ts` — why lists keep the envelope and singles unwrap it.
3. `apis/queries.ts` — `placeholderData`, invalidation, and cache patching in
   `setUserStatusInCache`.
4. `pages/Users.tsx` — the canonical listing page, heavily commented.
5. `components/UserForm.tsx` — the canonical form.
6. `utils/user-form.utils.ts` — turning a 409 into an error under the right input.

## One form, two modes

`UserForm` takes an optional `user` prop: present means edit, absent means create.
Two near-identical form components drift apart the moment a field is added to one
and forgotten in the other.

## Invalidate vs patch

- `create` / `update` → `invalidateQueries`. A new row can land on any page and
  the counts change.
- `suspend` / `activate` → `setQueryData`. Only one field flips and the row is
  already on screen, so patching keeps the badge instant. Stats are still
  invalidated, because those counts genuinely moved.

## Permissions

`users:view` gates the list and detail routes; `users:edit` gates create, update,
suspend and activate. The actions cell wraps its mutating entries in
`PermissionGuard`, so a read-only user gets a menu containing only what they can
actually do — not buttons that return 403.
