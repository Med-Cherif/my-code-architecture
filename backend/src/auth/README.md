# `src/auth/`

Authentication: who this request is from.

Authorization — what they may do — lives in `src/permissions/`.

```
auth.service.ts        the token lifecycle
auth.controller.ts     login, refresh, logout, password reset
strategies/            jwt (access) and jwt-refresh
guards/                JwtAuthGuard (global) and JwtRefreshGuard (refresh only)
decorators/            @Public, @Roles, @CurrentUser, @Device
interfaces/            JwtPayload, DeviceContext
docs/auth.swagger.ts   the error catalogue
```

## Secure by default

`JwtAuthGuard` is registered as `APP_GUARD`, so **every route requires a token**
unless it carries `@Public()`.

That direction is the point. Forgetting `@Public()` produces an endpoint that
returns 401 — noticed within minutes. Forgetting to add a guard, in the opposite
design, produces an endpoint silently open to the internet.

Apply `@Public()` **per route**, never on a controller class: a class-level
opt-out also exposes every route added to that controller later.

## Two secrets, two strategies

Access and refresh tokens are signed with **different secrets**. If the access
secret leaked, an attacker could forge short-lived access tokens — bad. With one
shared secret they could also forge refresh tokens and mint new access tokens
indefinitely — far worse.

`JwtModule.register({})` deliberately declares no default secret, so a forgotten
one is an error rather than a silent fallback to the wrong key.

## The payload is minimal

```ts
{ id, sid, type }
```

A JWT is signed but **not encrypted** — anyone holding it can read the payload.
So no email, no name, and crucially **no permissions**: embedding them would mean
a revoked permission stays effective until the token expires. The guard loads
them fresh instead.

`sid` is the session row id, and it is what makes a token revocable.

## Rotation

Every refresh issues a new pair and invalidates the old one. Without rotation, a
stolen refresh token is usable for days. With it, the thief and the real user
cannot both keep refreshing — whoever goes second presents a token whose hash no
longer matches.

`SessionService.validateRefreshToken` makes the three checks a signature cannot:
the session still exists, the token matches the stored argon2 hash, and the
session has not gone idle past `SESSION_TIMEOUT_IN_MINUTES`.

## Enumeration resistance

Login returns the **same** `InvalidCredentialsException` for an unknown email and
for a wrong password, and `forgot-password` always reports success.
Distinguishing the cases turns either endpoint into an oracle for discovering
which addresses are registered.

The suspended check runs **after** the password check, so account state is never
revealed to someone who does not know the credentials.

## Password reset revokes every session

If the reset was triggered because the account was compromised, leaving the
attacker session alive defeats the entire exercise.
