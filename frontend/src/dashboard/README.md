# `dashboard/`

The landing page, and the one screen that legitimately reads from several
features at once. A dashboard is a *view over* other features, so importing their
query hooks is correct here rather than a layering violation.

Each section is wrapped in `PermissionGuard` **and** split into its own child
component. That split is the point: because the guard returns before its child
renders, a finance user without `users:view` never fires the users-stats request
at all. Putting every query in the parent would fetch data the user is not
allowed to see and then hide the result — a permission leak and wasted requests.
