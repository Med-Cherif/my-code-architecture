# `auth/`

Sign in, password reset, and the session-expiry dialog.

## Login has three outcomes

The backend answers with a discriminated union, and `pages/Login.tsx` branches on
it:

| Response | Meaning | Where it goes |
|---|---|---|
| `twoFactorAuthEnabled: false` + tokens | signed in | dashboard |
| `twoFactorAuthEnabled: true` | OTP required | open the OTP dialog; no tokens yet |
| `needsPasswordReset: true` + `resetToken` | must change password | reset-password screen |

**The hook stores the tokens; the page decides where to go.** Storing has to
happen exactly once regardless of entry point, so it belongs in the mutation.
Navigation differs per screen, so it belongs in the page.

## A failed login is a form error, not a toast

`form.setError("root", { message })` puts the message directly above the fields,
where the user is already looking, and it clears itself on the next submit.
`RootFormMessage` renders it. A toast for a login failure is easy to miss and
lingers after the user has already retyped the password.

## `SessionExpired`

Mounted once in `MainLayout`, not per page.

The http client has no router access, so when a token refresh fails it only flips
`sessionStatus` in the auth store. This component watches that flag and owns the
user-facing consequence. Two end states, worded differently on purpose:

- **EXPIRED** — ordinary; a countdown runs, then the user is signed out.
- **SUSPENDED** — the account is blocked; signing in again will not help, so
  there is no countdown and no automatic sign-out.

The countdown lives in a child component so it resets by **mounting** rather than
by an effect calling `setState` to put it back to ten. Resetting state from an
effect costs an extra render pass every time and is flagged by
`react-hooks/set-state-in-effect`.

## Forgot-password reveals nothing

The screen shows the same confirmation whether or not the address exists.
Reporting "no account with that email" would let an attacker enumerate which
addresses are registered. The backend returns 200 either way for the same reason,
so there is deliberately no `onError` branch on that mutation.
