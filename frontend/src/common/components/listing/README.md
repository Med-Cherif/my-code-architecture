# `common/components/listing/`

The parts every list screen composes. `users/pages/Users.tsx` is the reference.

```
ListingContainer
  ListingToolbar     search + filters + actions
  ListingRenderer    picks "genuinely empty" vs "show the table"
    DataTable        + noDataFallback={<ListingNoMatchResult />}
    Pagination
```

## Three empty states, not one

This is the distinction that makes a listing feel finished:

| Situation | Component | Why it differs |
|---|---|---|
| No records at all, no filters | `ListingEmptyFallback` | Explain + offer the CTA that fixes it |
| Filters applied, nothing matched | `ListingNoMatchResult` | Keep the toolbar; offer **reset** |
| Request failed | `PageError` | Offer **retry** |

Collapsing the first two is the usual bug: a user types a bad filter, sees
"No users yet", and concludes the data was deleted.

`isSearchApplied()` decides which case applies. It ignores `page`, `limit` and
`sortOrder` — being on page 3 is not a filter.

## Immediate vs debounced values

`useSearch` returns two copies of the filter state:

- `values` — immediate. Bind CONTROLLED INPUTS to this.
- `searchValues` — debounced. Pass this to the QUERY.

Binding an input to the debounced copy makes typing lag by the debounce interval.

See `docs/08-listing-pages.md`.
