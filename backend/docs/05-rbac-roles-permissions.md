# 05 — Roles and permissions

**This is the real authorization boundary.** The frontend guards only hide UI:
anyone can edit the client bundle in memory, nobody can edit `PermissionsGuard`
on the server.

## Role vs permission

| | Role | Permission |
|---|---|---|
| Answers | who someone **is** | what they **may do** |
| Granted piecemeal | no | yes |
| Stored | a column on `users` | rows in `user_permissions` |
| Declared with | `@Roles(UserRole.OWNER)` | `@Permissions(PermissionType.USERS_EDIT)` |

Ownership is a role because it is *transferred*, not handed out. If it were a
permission, two people could hold it.

## The vocabulary

Always `"<resource>:<action>"`:

```
users:view    users:edit
orders:view   orders:edit
payments:view payments:edit
```

Both sides split on the colon, so resources and actions are handled generically
rather than as a flat list of special cases.

Mirrored by `frontend/src/permissions/interfaces/permission.d.ts`. Adding one
means editing **both** enums and re-running `npm run seed`.

## `edit` implies `view`

`EDIT_IMPLIES_VIEW` maps each edit permission to the view it satisfies, so a user
with `orders:edit` passes an `orders:view` check without holding both.

Requiring both grants would be bookkeeping that eventually falls out of sync —
someone gets `orders:edit`, nobody remembers `orders:view`, and half the UI
disappears.

The frontend expresses the same rule as a numeric ladder
(`permissionLevel: { view: 1, edit: 2 }`). A map is used here because it stays
explicit with two levels and does not imply an ordering between unrelated
actions — `export` is not "more" than `edit`.

## One guard, both gates

`PermissionsGuard` reads `ROLES_KEY` and `PERMISSIONS_KEY` together, in this
order:

```
1. OWNER  -> allow, unconditionally
2. role check, if the route declares one
3. permission check, if the route declares any (OR semantics)
```

A route with neither decorator passes — authentication was the only requirement,
and `JwtAuthGuard` already established it.

**Why one guard rather than two.** They answer the same question, and splitting
them makes the evaluation order implicit. The owner bypass only works if one
place knows about both — with two guards, a roles guard could reject an owner
before the permissions guard ever gets to wave them through.

### The owner bypass

An owner locked out of their own account by a mis-assigned permission has no way
back in. It short-circuits before anything else for that reason.

The owner holds **no permission rows** — the guard never checks them, so granting
any would be dead data implying a check that does not happen.

### The role is read from the database

Not from the JWT, on every guarded request. A demotion then takes effect on the
next request rather than whenever the access token happens to expire.

## Privilege-escalation guard

`PermissionsService.assignPermissions` refuses to let a non-owner grant a
permission they do not themselves hold:

```ts
if (actor.role !== UserRole.OWNER) {
  const actorPermissions = await this.getUserPermissionNames(actor.id);
  const notHeld = permissionNames.filter((name) => !actorPermissions.has(name));
  if (notHeld.length) throw new InsufficientPermissionsException({ ... });
}
```

Without it, a manager holding `users:edit` could grant themselves
`payments:edit` and become an owner in all but name. This is the standard hole in
a self-service permission system.

The same hole exists one level up, on the role itself. `CreateUserDto` only
accepts `manager` and `finance` (`UpdateUserDto` inherits that), so no request
can create or promote an owner. `UsersService.validateModifiable` also refuses
any change a user makes to their own account through `/users`, so a manager
cannot edit, suspend or delete themselves.

## Assignment replaces, it does not merge

`PUT /permissions/users/:id` takes the **complete** intended set; anything
omitted is revoked. PUT rather than PATCH, because it replaces a collection —
and revocation works by omission instead of needing a second endpoint.

`assignedBy` and `assignedAt` are recorded, so an audit asking how someone got
access has the answer in the row.

## Keeping the two sides in sync

| Backend | Frontend |
|---|---|
| `permissions/permissions.constants.ts` | `permissions/interfaces/permission.d.ts` |
| `EDIT_IMPLIES_VIEW` | `permissionLevel` |
| `PermissionsGuard` | `hasPermissionAccess` |
| `@Permissions(...)` on a route | `<PermissionRoute permissions={[...]}>` |

Gate a route and the button that calls it with the same list.

## Common mistakes

- Trusting the frontend guard and omitting `@Permissions()` on the route.
- Checking permissions before authentication.
- Reading the role from the JWT, so a demotion lags.
- Granting the owner permission rows.
- Adding a permission on one side only.
- Letting a non-owner grant a permission they do not hold.
