# `layouts/`

The two app shells. Which one a route uses is decided in `App.tsx`.

```
main-layout/    authenticated: sidebar + header + content
  app-header/
  app-sidebar/
auth-layout/    unauthenticated: centred card, nothing else
```

## `MainLayout`

`SidebarProvider > AppSidebar + SidebarInset(AppHeader + <Outlet/>)`.

Two things are mounted here rather than per page:

- **`<SessionExpired />`** — the session can expire during any request, and the
  dialog has to survive navigation. The http client cannot navigate (it has no
  router access), so it only flips `sessionStatus` in the auth store and this
  component owns the user-facing consequence.
- **`<Suspense>`** — without a boundary in the tree, a lazily-imported route
  suspends all the way up and blanks the whole app instead of just the content
  area.

## `AuthLayout`

Deliberately minimal: no sidebar, no header, no profile query. Anything that
assumes a session would fire a request guaranteed to 401 on these screens.

## The sidebar filters itself

`AppSidebar` renders `common/data/nav.data.tsx` and wraps each entry in
`PermissionGuard`, using the same rule that guards the routes. A link therefore
cannot appear for a page the user would immediately be redirected out of.

`side` flips to `right` for Arabic — see `docs/06-i18n-and-rtl.md`.
