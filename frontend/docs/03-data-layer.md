# 03 — The data layer

Every feature has exactly three files in `apis/`. No more, no fewer.

```
apis/keys.ts       what the cache is keyed by
apis/requests.ts   how to reach the network
apis/queries.ts    what components import
```

Three files instead of one `service.ts` because they change for different
reasons: an endpoint rename touches only `requests.ts`; a caching change touches
only `queries.ts`.

## `keys.ts` — the key factory

```ts
export const userKeys = {
  all: ["users"] as const,

  lists: () => [...userKeys.all, "list"] as const,
  list: (params: unknown = {}) => [...userKeys.lists(), { params }] as const,

  details: () => [...userKeys.all, "details"] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,

  stats: () => [...userKeys.all, "stats"] as const,
};
```

Rules:

- **Every level is a function**, even zero-argument ones. Uniform to call, and
  adding a parameter later is not a breaking change at every call site. (The
  reference repos are inconsistent here — some use constants, some functions.
  This project standardises on functions.)
- **Each level extends the one above.** That is what makes invalidation
  hierarchical:

  ```ts
  invalidateQueries({ queryKey: userKeys.all })       // everything
  invalidateQueries({ queryKey: userKeys.lists() })   // every list, any filter
  invalidateQueries({ queryKey: userKeys.detail(id) })// one record
  ```

- **Filters are an object in the key.** Two filter sets are two cache entries, so
  going back to a previous filter is instant.

Nested resources scope under their parent, so invalidating the parent clears
them: `history: (id) => [...detail(id), "history"]`.

## `requests.ts` — transport only

```ts
export const userRequests = {
  getAll: async (params = {}) => {
    const response = await httpClient.get<ApiPaginatedResponse<User>>("/users", { params });
    return response.data;          // LIST -> keep { data, meta }
  },
  getDetails: async (id: string) => {
    const response = await httpClient.get<ApiResponse<User>>(`/users/${id}`);
    return response.data.data;     // SINGLE -> unwrap to the record
  },
};
```

**Why lists and singles differ.** A single response is `{ data }` and a
paginated one is `{ data, meta }`. The list caller needs `meta` to render
pagination, so it keeps the envelope; the detail caller needs nothing but the
record, so unwrapping saves every consumer writing `.data.data`.

**Responses typed, payloads `unknown`.** The payload shape is already defined by
the zod schema in `schemas/`; repeating it here means maintaining the same type
twice, and they will drift.

No react-query in this file. No toasts. No component concerns.

## `queries.ts` — the hooks

The only file components import from.

```ts
export const useGetUsersQuery = (params = {}) =>
  useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => userRequests.getAll(params),
    placeholderData: (prev) => prev,
  });
```

### `placeholderData: (prev) => prev` on every list

Without it, changing page unmounts the table to a skeleton and the layout jumps.
With it, the previous page stays on screen — dimmed via `isFetching` — until the
next arrives.

### Derived values go in `select()`

```ts
select(order) {
  return {
    ...order,
    canBeCancelled: isOrderCancellable(order.status),
    itemsCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
  };
}
```

react-query memoises it, so it does not recompute on every render, and every
consumer agrees on the answer instead of each deriving it separately.

### Mutations: invalidate or patch

**Invalidate** when the change could affect rows you cannot see — a create, a
delete, anything that shifts pagination or counts.

**Patch with `setQueryData`** when exactly one known field flips on a row already
on screen. `setUserStatusInCache` in `users/apis/queries.ts` does this for
suspend/activate, so the badge updates instantly. It still invalidates the stats,
because those counts really did move.

### No toasts in hooks

```ts
mutation.mutate(values, {
  onSuccess: () => toast.success(t("user-created-successfully")),
  onError: (error) => handleUserFormError({ error, t, form }),
});
```

The same mutation reads differently from a list, a detail page, and a bulk
action. A message baked into the hook cannot be overridden, only duplicated.

## The QueryClient defaults

In `common/providers/query-client.provider.tsx`:

| Option | Value | Why |
|---|---|---|
| `refetchOnWindowFocus` | `false` | A dashboard, not a live feed. Alt-tabbing should not re-hit a paginated endpoint. |
| `refetchOnMount` | `false` | Navigating back to a list should be instant. |
| `staleTime` | `30_000` | Without it, react-query treats data as stale immediately and refetches on every remount. |
| `retry` | not on 4xx | A 403 will still be a 403 three attempts later. Only 5xx and network errors are worth retrying. |

## The http client

See `src/common/apis/README.md`. In short: bearer token, device id, single-flight
refresh with a replay queue, and a separate un-intercepted instance for the
refresh call itself.

Errors are **not** normalised in the interceptor — raw `AxiosError`s propagate so
react-query can read the status. Normalise at the call site with
`common/utils/error.utils.ts`.

## Common mistakes

- **Calling `requests.ts` from a component.** No cache, no invalidation, no
  loading state.
- **Hand-writing a key array.** `queryKey: ["users", id]` will not be cleared by
  `invalidateQueries({ queryKey: userKeys.all })` if the shape drifts. Always use
  the factory.
- **Forgetting `placeholderData` on a list.** The table will flash on every page
  change.
- **Deriving in the component instead of `select()`.** Recomputed every render,
  and two components can disagree.
- **A toast inside a mutation hook.** Move it to the call site.
- **Invalidating `all` when a patch would do.** Correct, but throws away cached
  pages the user is about to scroll back to.
