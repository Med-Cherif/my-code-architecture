# `orders/`

Customer orders and their status workflow.

Shows two things the users feature does not.

## Derived state in `select()`

`useGetOrderDetailsQuery` adds `canBeCancelled` and `itemsCount` inside
`select()` rather than in the component. react-query memoises the result, so it
is not recomputed on every render, and every consumer of the order agrees on the
answer instead of each deriving it separately.

## A nested resource

`orderKeys.history(id)` is scoped **under** `detail(id)`:

```ts
detail:  (id) => [...details(), id]
history: (id) => [...detail(id), "history"]
```

so invalidating the order also clears its timeline.

Status history is append-only on the backend — a status is never overwritten
without a row recording the transition and its reason — which is what makes the
timeline reconstructable rather than a guess.

`pages/OrderDetails.tsx` runs the order and the history as two independent
queries: the header renders as soon as the order arrives while the timeline shows
its own skeleton. Blocking the whole page on the slowest query is the common
mistake; it makes the screen feel slower than it is.

## Cancelling

`components/CancelOrder.tsx` is a destructive action behind a confirmation, with
its own small form. Note the error handling: instead of a blanket failure toast,
the backend error CODE is mapped to a specific message, with a local override so
losing a race to a shipment reads sensibly.

`isOrderCancellable` duplicates a backend rule on purpose. The server still
rejects an illegal transition; this only avoids offering a button that is
guaranteed to fail.
