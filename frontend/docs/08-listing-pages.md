# 08 — Listing pages

The dominant page shape. `users/pages/Users.tsx` is the reference implementation
and is heavily commented — read it alongside this guide.

## Composition

```
Page
  PageHeader > PageHeaderContent > PageTitle / PageDescription
             > PageActions          primary action lives here
  Statistics                        own query, own loading state
  ListingContainer
    ListingToolbar                  search + filters + actions
    ListingRenderer                 "genuinely empty" vs "show the table"
      DataTable                     + noDataFallback={<ListingNoMatchResult />}
      Pagination
```

With two short-circuits at the top:

```tsx
if (isPending) return <PageLoadingListing />;
if (isError)   return <PageError onRetry={refetch} />;
```

## Four ideas doing the work

### 1. The URL is the state

```tsx
const { values, searchValues, setValue, reset } = useSearch({
  initialValues: { page: 1, limit: defaultLimit, search: "", status: null },
  resetMap: { search: ["page"], status: ["page"] },
});
```

Filters and page live in the query string, so a filtered view is shareable,
survives a refresh, and back/forward behave. Values equal to their default are
omitted, keeping URLs clean.

`resetMap` declares cascades: changing `status` resets `page`. Without it the
user applies a filter while on page 4, the result has two pages, and they stare
at an empty table.

### 2. Two copies of the filter state

- **`values`** — immediate. Bind CONTROLLED INPUTS to this.
- **`searchValues`** — debounced. Pass this to the QUERY.

```tsx
<ListingToolbar
  searchValue={values.search}                                    // immediate
  onSearchChange={(v) => setValue("search", v, { debounced: true })}
/>
useGetUsersQuery(searchValues)                                   // debounced
```

Binding an input to the debounced copy makes typing lag by the debounce interval
and feels broken.

Free text gets `{ debounced: true }`. A select does not — a click is already a
deliberate, single action.

### 3. `isPending` vs `isFetching`

| Flag | Means | Response |
|---|---|---|
| `isPending` | no data yet, first load | replace the page with `PageLoadingListing` |
| `isFetching` | data exists, updating | `DataTable isLoading` — skeleton rows only |

This is why paging does not tear the page down: the header, stats and toolbar
stay mounted while only the rows shimmer. Combined with
`placeholderData: (prev) => prev`, the previous page stays visible until the next
arrives.

### 4. Three empty states, not one

| Situation | Component | Why it must differ |
|---|---|---|
| No records at all, no filters | `ListingEmptyFallback` | Explain, and offer the CTA that fixes it |
| Filters applied, nothing matched | `ListingNoMatchResult` | Keep the toolbar, offer **reset** |
| Request failed | `PageError` | Offer **retry** |

Collapsing the first two is the classic bug: a user types a bad filter, sees "No
users yet", and concludes the data was deleted.

```tsx
const hasNoData = !isSearchApplied({ values }) && data.data.length === 0;
```

`isSearchApplied` ignores `page`, `limit` and `sortOrder` — being on page 3 is
not a filter.

The first case is handled by `ListingRenderer` (the whole table and toolbar are
pointless). The second is `DataTable`'s `noDataFallback`, rendered inside the
table body so the toolbar survives and the user can undo what hid the rows.

## Never render undefined

```tsx
const { data = defaultPaginatedData, ... } = useGetUsersQuery(searchValues);
```

`defaultPaginatedData` guarantees `data.data` is an array and the pagination
fields are numbers on the very first render, so no page needs `data?.data?.map`.

## Columns

Column arrays live at **module scope**, outside any component, so they are not
recreated on every render — which would remount every cell.

That is why headers use `<Trans i18nKey>` rather than `t()`: `t` needs a hook,
and a hook cannot be called at module scope. `<Trans>` is a component, so it can.

```tsx
export const userColumns: ColumnDef<User>[] = [
  { id: "name",   header: () => <Trans i18nKey="name" />,   cell: ({ row: { original } }) => original.name },
  { id: "actions",header: () => <Trans i18nKey="actions" />,cell: ({ row: { original } }) => <UserActionsCell data={original} /> },
];
```

Row actions go in a sibling `<Name>ActionsCell.tsx`, which is where hooks,
mutations and dialogs are allowed to live. Mutating entries are wrapped in
`PermissionGuard`, so a read-only user gets a menu with only the actions they can
actually use.

## Server-side everything

`DataTable` is presentational. It has no sorting, filtering or pagination models —
all three happen on the server via URL params. Adding client-side sorting to a
paginated table sorts only the current page, which is worse than no sorting.

## Adding a filter

Three edits, nothing else:

1. a key in `initialValues`
2. an entry in `resetMap` so it returns to page 1
3. a control in the toolbar, calling `setValue`

`payments/pages/Payments.tsx` has two filters and is otherwise identical to the
one-filter version.

## Common mistakes

- Binding an input to `searchValues` — typing lags.
- Forgetting the `resetMap` entry — filtered into an empty page.
- One empty state for all three cases.
- Using `isFetching` where `isPending` belongs — the page flashes on every keystroke.
- Omitting `placeholderData` — the table flashes on every page change.
- Building the column array inside the component — every cell remounts each render.
- Calling `t()` in a module-scope column definition.
