# `src/orders/`

Orders and their status workflow. Demonstrates the two things the users module
does not: a **state machine** and **transactions**.

## The state machine is data

```ts
export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.PENDING]:   [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
  [OrderStatus.CONFIRMED]: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
  [OrderStatus.SHIPPED]:   [OrderStatus.DELIVERED],
  [OrderStatus.DELIVERED]: [],
  [OrderStatus.CANCELLED]: [],
};
```

Declared in `common/enums/order.enums.ts` rather than as scattered
`if (status === ...)` checks. One place to read the workflow, one place to change
it, and the terminal states say so explicitly with empty arrays.

## `transitionTo` is the only way a status changes

It enforces two invariants together, so no caller can forget either:

1. The transition must be legal. Without a central check, any endpoint that
   assigns the field can move a delivered order back to pending.
2. A history row is **always** written, in the same transaction.

Anything that needs to move an order calls this — including `PaymentsService`,
which is why `OrdersModule` exports the service.

## Transactions

`create` writes three tables (order, items, history). A crash between the order
insert and the history insert would leave an order with no origin record, and the
history table would stop being a complete account of what happened — which is the
only thing that makes it worth having.

`dataSource.transaction(async (manager) => ...)` handles commit and rollback; the
callback either returns or throws.

## The total is computed server-side

`CreateOrderDto` has no `totalAmount` field. Accepting one from the client is a
price-tampering vector. It is derived from the items, which carry `unitPrice`
copied at purchase time rather than joined live — otherwise a price change
tomorrow silently rewrites what a customer paid last week.

## Nested DTO validation needs two decorators

```ts
@ValidateNested({ each: true })
@Type(() => CreateOrderItemDto)
items: CreateOrderItemDto[];
```

`@ValidateNested` tells class-validator to descend; `@Type` tells
class-transformer what to instantiate. Without `@Type` the elements stay plain
objects, carry no validation metadata, and the nested rules are **silently
skipped** — the array looks validated but is not.

## Cancellation requires a reason

Every transition writes a history row, and a cancellation with a null reason
makes that row useless when support later asks what happened.
