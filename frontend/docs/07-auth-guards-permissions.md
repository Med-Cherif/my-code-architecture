# 07 — Auth, guards and permissions

Three independent gates. Most actions pass through more than one.

| Gate | Question | Source of truth |
|---|---|---|
| 1. Auth | Is anyone signed in? | `useAuthStore` (zustand) |
| 2. Permission | May this user do it? | profile query + `hasPermissionAccess` |
| 3. Role | Is this the owner? | profile query |

## Gate 1 — auth

`common/stores/auth.store.ts` holds two things and nothing else:

```ts
isAuth: !!localStorage.getItem("access_token"),
sessionStatus: null,   // ACTIVE | EXPIRED | SUSPENDED
```

`isAuth` is seeded from localStorage synchronously, which is why a hard refresh
does not flash the login screen before the first request resolves.

**The store does not hold the current user.** Identity is server state and lives
in the `profile` react-query cache, so it can be refetched and invalidated.
Copying it into zustand would create a second source of truth that drifts the
moment a permission changes.

### Token lifecycle

1. Login writes `access_token` + `refresh_token` (mutation `onSuccess`).
2. Every request attaches the access token (request interceptor).
3. On 401 the client refreshes **once** and replays the queued requests.
4. If refresh fails, `onSessionExpired()` flips `sessionStatus`.
5. `SessionExpired`, mounted in `MainLayout`, shows a countdown and signs out.

The http client cannot navigate — it has no router access — so it only flips a
flag and lets a component own the consequence.

`SUSPENDED` is a separate end state: the account is blocked, so there is no
countdown and no auto sign-out, because signing in again would not help.

## Gate 2 — permissions

A permission is always `"<resource>:<action>"`:

```
users:view   users:edit
orders:view  orders:edit
payments:view payments:edit
```

Splitting on `:` lets resources and actions be handled generically instead of
maintaining a flat list of special cases.

### Actions are ranked

```ts
export const permissionLevel = { view: 1, edit: 2 };
```

Holding `orders:edit` satisfies an `orders:view` check. Someone who can modify a
thing can obviously see it, and granting both would be noise that eventually gets
out of sync.

The backend expresses the same rule as an `EDIT_IMPLIES_VIEW` lookup map. A
numeric ladder is used on the client because it extends to a third level without
changing the comparison.

### `hasPermissionAccess`

```ts
hasPermissionAccess({ permissions, role, userPermissions }): boolean
```

- `permissions` is **OR** — the user needs at least one of them.
- `UserRole.OWNER` short-circuits to `true`; an owner cannot lock themselves out.
- Otherwise it compares levels per resource.

## The guard components

| Guard | Use | On failure |
|---|---|---|
| `ProtectedRoute` | every authenticated route | redirect to login |
| `AuthRoute` | login / forgot / reset pages | redirect to dashboard |
| `PermissionGuard` | a button, section or table action | render `forbiddenFallback` |
| `PermissionRoute` | a whole route | redirect to dashboard |
| `OwnerGuard` | an owner-only section | render `fallback` |
| `OwnerRoute` | an owner-only route | redirect to dashboard |

### Composition order is not arbitrary

```tsx
<ProtectedRoute>
  <PermissionRoute permissions={[Permission.USERS_VIEW]}>
    <Users />
  </PermissionRoute>
</ProtectedRoute>
```

Reversed, you would ask whether an unauthenticated visitor holds `users:view` —
checking the permissions of nobody. `PermissionGuard` reads the profile query,
which only resolves when there is a session.

### Guard vs Route

`PermissionRoute` is literally `PermissionGuard` with a `<Navigate>` fallback.
Use `*Guard` to hide a thing; use `*Route` to redirect a page.

### Different permissions per route in one feature

```tsx
{ path: pathnames.users,      permissions: [Permission.USERS_VIEW] }
{ path: pathnames.createUser, permissions: [Permission.USERS_EDIT] }
```

The gate is per route, not per feature. A read-only user can open the list and is
bounced from the create screen.

## One source of truth for navigation

Sidebar links carry their own permissions:

```tsx
{ label: "users-management", href: pathnames.users, permissions: [Permission.USERS_VIEW] }
```

`AppSidebar` wraps each entry in `PermissionGuard`, so the menu filters itself
with exactly the rule that guards the route. A link can never appear for a page
the user would immediately be redirected out of.

## Guards are not security

They hide UI the user cannot use. **The server re-checks every request, and that
check is the real boundary.** Anyone can edit the client bundle in memory; nobody
can edit `PermissionsGuard` on the server.

Treat a client guard as a courtesy — it stops honest users hitting 403s — never
as protection for data.

## Where a query fires matters

```tsx
<PermissionGuard permissions={[Permission.USERS_VIEW]}>
  <UsersSummary />   {/* owns its own query */}
</PermissionGuard>
```

Because the guard returns before the child renders, the query never fires for a
user without the permission. Hoisting the query into the parent would fetch data
the user is not allowed to see and then hide the result — a leak and a wasted
request. `dashboard/pages/Home.tsx` splits its sections into child components for
exactly this reason.

## Common mistakes

- `PermissionRoute` outside `ProtectedRoute`.
- Trusting a guard for security instead of checking on the server.
- A sidebar link whose permissions do not match its route guard.
- Fetching in the parent and guarding the child.
- Adding a permission to the frontend enum but not the backend.
- Putting the user object in zustand — it goes stale and never refetches.
