# `src/permissions/`

The authorization system. **This is the real access boundary** — the frontend
guards only hide UI.

```
permissions.constants.ts        PermissionType, EDIT_IMPLIES_VIEW, role defaults
decorators/permissions.decorator.ts   @Permissions(...)
guards/permissions.guard.ts     enforces @Roles() AND @Permissions()
permissions.service.ts          lookups + assignment
permissions.controller.ts       the catalogue and the assign endpoint
```

## The vocabulary

`"<resource>:<action>"`, mirrored by the frontend enum in
`frontend/src/permissions/interfaces/permission.d.ts`. Both sides split on the
colon, so resources and actions are handled generically.

## `edit` implies `view`

`EDIT_IMPLIES_VIEW` maps each edit permission to the view it satisfies. Someone
who can modify orders can obviously see them; requiring both grants would be
bookkeeping that eventually falls out of sync.

The frontend expresses the same rule as a numeric ladder. A map is used here
because it stays explicit and does not imply an ordering between unrelated
actions — `export` is not "more" than `edit`.

## One guard, both gates

`PermissionsGuard` reads `ROLES_KEY` and `PERMISSIONS_KEY` together, in this
order:

1. **OWNER bypasses everything.** An owner locked out by a mis-assigned
   permission has no way back in.
2. Role check, if the route declares one.
3. Permission check, if the route declares any (OR semantics).

A route with neither decorator passes — authentication was the only requirement,
and `JwtAuthGuard` already established it.

Splitting this into two guards would make the evaluation order implicit, and the
owner bypass only works if one place knows about both.

## Role vs permission

A **role** is who someone is; it cannot be granted piecemeal. A **permission** is
what they may do; it is assignable. Ownership is a role because it is
transferred, not handed out.

The role is read from the **database** on each guarded request, not from the JWT,
so a demotion takes effect on the next request rather than whenever the token
expires.

## Privilege-escalation guard

`assignPermissions` refuses to let a non-owner grant a permission they do not
themselves hold. Without it, a manager with `users:edit` could grant themselves
`payments:edit` — the classic hole in self-service permissions.
