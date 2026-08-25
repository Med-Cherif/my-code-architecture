# `profile/`

The currently signed-in user.

Small, but load-bearing: **every guard depends on `useGetProfileQuery`**, which
makes it the most-read cache entry in the app. react-query dedupes it, so the
sidebar, the header and a dozen `PermissionGuard`s all share a single request.

Two deliberate options on that query:

- `enabled: isAuth` — without it the query fires on the login screen, 401s, and
  trips the token-refresh interceptor for nothing.
- `staleTime: 60_000` — permissions gate the UI, so a long stale window would
  keep showing buttons the user has just lost access to.

Identity lives here rather than in the auth store because it is **server state**:
it must be refetchable and invalidatable. The store holds only `isAuth` and
`sessionStatus`.
