# `src/payments/`

Payments and refunds. Demonstrates **money handling**, **row locking** and
**crossing a module boundary correctly**.

## Money is integer centimes, everywhere

`amount` and `refundedAmount` are `bigint` columns typed as `string` in JS
(TypeORM maps bigint to string to avoid losing precision past 2^53).

`RefundPaymentDto` uses `@IsInt`, which rejects `12.50` outright. Accepting a
decimal would invite floating-point rounding into the one place it does the most
damage.

`refundedAmount` **accumulates** rather than being a boolean, because refunds can
be partial and repeated. A boolean cannot express "refund the remaining 20 of
100", and a single `refundAmount` cannot express two refunds against one payment.

## The row lock is not theoretical

```ts
const payment = await manager.findOne(Payment, {
  where: { id: paymentId },
  lock: { mode: 'pessimistic_write' },
});
```

Refund is a read-check-write: read `refundedAmount`, check the balance, write the
new total. Without the lock, two concurrent requests both read `0`, both conclude
the full amount is available, and the customer is refunded twice.

This is a real race, not a hypothetical one — a double-clicked button is enough
to trigger it.

The check also cannot live in the DTO: the maximum depends on how much of *this*
payment is left, which the DTO cannot know.

## Crossing a module boundary

`PaymentsModule` imports `OrdersModule` and injects **`OrdersService`**, not an
Order repository.

That is the rule: depend on the service that owns the invariants. Registering
`TypeOrmModule.forFeature([Order])` here would let this module write order rows
directly, bypassing the state machine and the history record — the two things
that make an order status trustworthy.

So capturing a payment calls `ordersService.transitionTo(...)`, and the
transition is validated and recorded exactly as if a human had done it.

It only advances from `PENDING`, so a second payment against an already-confirmed
order is not rejected by the state machine.

## Partial refunds keep the payment CAPTURED

Only a fully refunded payment moves to `REFUNDED`. Flipping the status on a
partial refund would make the remaining balance unrefundable.
