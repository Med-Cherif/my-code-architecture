# 04 — Auth, sessions and devices

Authentication answers *who is this request from*. Authorization —
*what may they do* — is `05-rbac-roles-permissions.md`.

## Secure by default

`JwtAuthGuard` is registered as `APP_GUARD`, so every route requires a valid
access token unless it carries `@Public()`.

The direction matters. Forgetting `@Public()` gives a route that returns 401,
which is noticed in minutes. Forgetting to *add* a guard, in the opposite design,
gives a route silently open to the internet.

Apply `@Public()` **per route**, never on a controller class — a class-level
opt-out also exposes every route added to that controller later.

## Three secrets, not one

| Token | Secret | Lifetime |
|---|---|---|
| access | `ACCESS_TOKEN_SECRET` | 15m |
| refresh | `REFRESH_TOKEN_SECRET` | 7d |
| password reset | `RESET_PASSWORD_TOKEN_SECRET` | 15m |

If the access secret leaked, an attacker could forge short-lived access tokens —
bad. With one shared secret they could also forge refresh tokens and mint access
tokens indefinitely, and forge password-reset links. Separate secrets bound the
blast radius.

`JwtModule.register({})` deliberately declares **no** default secret. Every sign
call passes its own, so a forgotten secret is an error rather than a silent
fallback to the wrong key.

## The payload is minimal

```ts
interface JwtPayload { id: string; sid: string; type: 'access' | 'refresh' }
```

A JWT is signed but **not encrypted** — anyone holding it can decode the payload.
So: no email, no name, and crucially **no permissions**. Embedding permissions
would mean a revoked one stays effective until the token expires.

`sid` is the session row id, and it is what makes a token revocable.

## Why sessions exist

A pure-JWT refresh scheme cannot be revoked. The token is valid because it is
signed, and the server has nothing to check it against — so "log out all devices"
and "suspend this account" cannot take effect until expiry.

A `sessions` row per (user, device) fixes that:

- `refreshTokenHash` — argon2, never the token. A database leak must not hand
  over usable credentials.
- `deviceId` — from the `x-device-id` header the frontend generates once and
  persists. Reusing the row means signing in twice on one browser does not
  accumulate entries, so the session list stays meaningful.
- `lastActive` — drives the idle timeout.

## Rotation

Every refresh issues a **new pair** and invalidates the old one.

Without rotation, a stolen refresh token works for days. With it, the thief and
the real user cannot both keep refreshing: whoever goes second presents a token
whose hash no longer matches, and is rejected.

`SessionService.validateRefreshToken` makes the three checks a signature cannot:

1. the session row still exists → revocation works
2. the token matches the stored hash → a rotated-away token is useless
3. the session is not idle → an abandoned tab cannot be revived weeks later

## The refresh endpoint is `@Public()`

Which looks wrong until you see why: the *entire reason* to call it is that the
access token has expired, so the global `JwtAuthGuard` would reject it.
`JwtRefreshGuard` is applied instead and validates the refresh token.

## `validate()` returns the payload

Neither strategy loads a `User`. Nest assigns the return value to `request.user`,
so `request.user` **is** the payload.

A database read on every authenticated request, to fetch a record most handlers
never touch, is a lot of load for nothing. Handlers that need the user fetch it;
`PermissionsGuard` fetches the role and permissions only when a route declares
some.

## Suspension takes effect immediately

Setting the status flag alone changes nothing for someone already holding a valid
access token. So `UsersService.setStatus` also revokes every session, and
`refreshTokens` re-checks the status — which caps the window at one access-token
lifetime rather than one refresh-token lifetime.

## Enumeration resistance

- Login returns the **same** `InvalidCredentialsException` for an unknown email
  and for a wrong password.
- The suspended check runs **after** the password check, so account state is not
  revealed to someone who does not know the credentials.
- `forgot-password` always reports success.

Any of these distinguishing its cases turns the endpoint into an oracle for
discovering which addresses are registered.

## Password reset revokes everything

If the reset was triggered by a compromise, leaving the attacker session alive
defeats the exercise.

## Common mistakes

- `@Public()` on a controller class instead of a route.
- One JWT secret for every token type.
- Putting permissions or a role in the payload — they go stale.
- Signature-only refresh validation, with no session lookup.
- Storing the refresh token instead of its hash.
- Suspending a user without revoking their sessions.
- Different responses for unknown-email and wrong-password.
