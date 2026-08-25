# `common/hooks/`

Reusable behaviour. Naming is `<name>.hooks.ts`.

| Hook | Purpose |
|---|---|
| `use-search.hooks.ts` | Filter + pagination state, synced to the URL query string |
| `use-debounce.hooks.ts` | Value debounce, used by `useSearch` |
| `use-disclosure.hooks.ts` | `{ isOpen, onOpen, onClose, toggle }` for dialogs |
| `pagination.hooks.ts` | Page-number ranges with `DOTS` ellipsis |
| `media-query.hooks.ts` | `useMediaQuery`, `useIsMobile` |
| `use-dir.hooks.ts` | `"rtl"` for Arabic, plus `useLanguageCode()` |

## `useSearch` is the important one

It makes the URL the single source of truth for a listing, so a filtered view is
shareable, survives refresh, and works with back/forward.

```ts
const { values, searchValues, setValue, reset } = useSearch({
  initialValues: { page: 1, limit: 10, search: "", status: null },
  resetMap: { search: ["page"], status: ["page"] },
});
```

- **`values`** immediate → bind to controlled inputs.
- **`searchValues`** debounced → pass to the query.
- **`resetMap`** declares cascades. Changing `status` resets `page`, otherwise
  the user lands on page 4 of a 2-page result and sees an empty table.
- `setValue(name, value, { debounced: true })` for free text; omit the flag for
  selects, where a click is already deliberate.

Values equal to their default are omitted from the query string, keeping URLs clean.

### Direction is derived, never stored

`useDir()` computes from the active language. A separate `direction` state would
be a second source of truth guaranteed to drift.
