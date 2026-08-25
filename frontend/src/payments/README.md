# `payments/`

Captured, refunded and failed payments.

## Two filters instead of one

`pages/Payments.tsx` filters by status AND method. Adding a filter touches exactly
three things: one key in `initialValues`, one entry in `resetMap`, one control in
the toolbar. Nothing else changes — which is the whole reason filter state lives
in `useSearch` rather than in `useState`.

## A runtime-dependent schema

`schemas/refund-payment.schema.ts` is a **factory**, not a constant: the maximum
refund is a property of the payment being refunded, so it cannot be known when
the module loads.

```ts
const schema = refundPaymentSchema(refundableAmount);
```

It also exports **two** types, because `.transform()` makes them genuinely
different:

- `z.input<>` — what the form holds while the user types (`amount` is a string,
  straight off the input element)
- `z.output<>` — what `onSubmit` receives after parsing (`amount` is a number)

Both must be handed to `useForm`:

```ts
useForm<RefundPaymentFieldValues, unknown, RefundPaymentValues>(...)
```

Passing only one is the usual cause of the
`Resolver<...> is not assignable to Resolver<...>` error, because react-hook-form
then assumes the field values and the submitted values have the same shape. Any
schema using `.transform()` or `.coerce` needs this.

## Cross-feature invalidation

A refund changes the payment *and* the order it belongs to, so
`useRefundPaymentMutation` imports `orderKeys` and invalidates both. Importing
another key factory is the one sanctioned cross-feature import — the alternative
is an order screen still showing "paid" after the money went back.

## Money

Amounts are integer **centimes** end to end. Format only at the edge, with
`formatAmount()`. Never do currency arithmetic in floating point.
