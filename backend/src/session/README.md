# `src/session/`

Owns the `sessions` table: one row per (user, device).

Extracted from `auth/` because session lifecycle is genuinely separate from
credential checking — and because "list my sessions" and "log out everywhere" are
user-facing features that have nothing to do with logging in.

## Why sessions exist at all

A pure-JWT refresh scheme **cannot be revoked**. The token is valid because it is
signed, and the server has nothing to check it against, so suspending an account
does not take effect until the token expires.

A session row fixes that: deleting it invalidates the refresh immediately.

## `validateRefreshToken` makes three checks

1. **the row still exists** — revocation works
2. **the token matches the stored argon2 hash** — a rotated-away token is useless
3. **the session is not idle** past `SESSION_TIMEOUT_IN_MINUTES` — an abandoned
   tab cannot be revived weeks later

A signature check gives none of these.

## One row per device

Keyed on the `x-device-id` header the frontend generates once and persists in
localStorage. Reusing the row means signing in twice on one browser does not
accumulate entries, so the session list stays meaningful — and it invalidates the
previous refresh token for that device, since the hash is overwritten.

Without a device id, "log out all devices" would list twenty entries for one
laptop.

## The hash, never the token

A database dump must not hand an attacker usable credentials.

## Who calls `revokeAllForUser`

Three places, and all three matter: suspending a user, resetting a password, and
the explicit "log out everywhere" endpoint. A status flag alone changes nothing
for someone already holding a valid access token.

See `docs/04-auth-sessions-devices.md`.
