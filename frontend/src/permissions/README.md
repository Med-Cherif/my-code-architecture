# `permissions/`

The permission vocabulary and the function that evaluates it. No pages — this
feature is a library the guards consume.

## Shape

A permission is always `"<resource>:<action>"`:

```
users:view   users:edit
orders:view  orders:edit
payments:view payments:edit
```

Splitting on `:` means resources and actions can be handled generically instead
of maintaining a flat list of special cases.

## Actions are ranked

`permissionLevel` gives `view: 1`, `edit: 2`. Holding `orders:edit` therefore
satisfies an `orders:view` check — a user who can modify something can obviously
see it, and granting both would be noise.

The backend expresses the same rule as an `EDIT_IMPLIES_VIEW` lookup map. A
numeric ladder is used here because it extends to a third level without changing
the comparison.

## `hasPermissionAccess`

```ts
hasPermissionAccess({ permissions, role, userPermissions }): boolean
```

- `permissions` is **OR**: the user needs at least one.
- `UserRole.OWNER` short-circuits to `true` — an owner cannot lock themselves out.
- Otherwise it compares levels per resource.

## Adding a resource

Three edits, in this order:

1. `interfaces/permission.d.ts` — add to `PermissionResource` and `Permission`.
2. `data/permission.data.ts` — add to `permissionResourceActions`.
3. The backend enum in `backend/src/permissions/permissions.constants.ts`.

Skipping step 3 means the UI offers something the server will reject.

See `docs/07-auth-guards-permissions.md`.
