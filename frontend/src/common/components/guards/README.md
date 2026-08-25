# `common/components/guards/`

Three independent gates. Most actions pass through more than one.

| Guard | Question | Failure |
|---|---|---|
| `ProtectedRoute` | Is there a session? | redirect to login |
| `AuthRoute` | Is there NO session? (login pages) | redirect to dashboard |
| `PermissionGuard` | Does the user hold the permission? | render `forbiddenFallback` |
| `PermissionRoute` | same, at route level | redirect to dashboard |
| `OwnerGuard` | Is this the owner? | render `fallback` |
| `OwnerRoute` | same, at route level | redirect to dashboard |

## Composition order matters

```tsx
<ProtectedRoute>                                  {/* is anyone signed in? */}
  <PermissionRoute permissions={[Permission.USERS_VIEW]}>
    <Users />
  </PermissionRoute>
</ProtectedRoute>
```

Reversed, you would ask whether an unauthenticated visitor holds `users:view` —
checking the permissions of nobody.

## Guard vs Route

- `*Guard` hides a **thing**: a button, a table action, a card. Use inline.
- `*Route` redirects a **page**. Use in `App.tsx`.

`PermissionRoute` is literally `PermissionGuard` with a `<Navigate>` fallback.

## Why these live in `common/` despite importing features

They import from `profile`, `permissions` and `users`, which inverts the usual
`common` never depends on a feature rule. It is deliberate: authorization needs
the current user, and the current user is server state owned by a feature.
Concentrating that coupling here beats spreading it across every feature that
guards a route. See `docs/01-architecture.md`.

## These are not security

They hide UI the user cannot use. The server re-checks every request and that
check is the real boundary. A guard is a courtesy, not a lock — never rely on one
to protect data.

See `docs/07-auth-guards-permissions.md`.
