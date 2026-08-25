# 03 — Database, migrations and seeds

TypeORM + PostgreSQL. Three folders, at the paths the project fixes:
`src/entity/`, `src/migrations/`, `src/seed/`, with the connection in
`src/database/`.

## `CoreEntity`

Every entity extends it, so four decisions apply uniformly:

| Choice | Why |
|---|---|
| UUID primary key | Sequential ids leak business volume — an order id of 47 tells a competitor a lot — and make enumeration trivial |
| `timestamptz` | Plain `timestamp` discards the offset, so the same value means different instants in different deployments |
| Soft delete | TypeORM excludes deleted rows from every find automatically, and records stay auditable |
| Extends `BaseEntity` | A loaded entity can `softRemove()` itself without going back through a repository |

## Column conventions

- **Always declare `type:`.** Inference works until it does not, and the failure
  shows up as a wrong column type in a generated migration.
- **`select: false` on secrets.** `User.passwordHash` is excluded from every
  query that does not ask for it, so one careless `return user` cannot leak it.
  Reading it takes an explicit `select`.
- **Explicit `@JoinColumn({ name })`** so the FK column name is stable.
- **`onDelete` is a decision.** `CASCADE` where the child is meaningless alone
  (order items); `SET NULL` where the reference is an audit pointer that must
  survive the actor being deleted (`changedBy`).

## Money is `bigint` centimes

Never `float`, `double` or `real`. Binary floating point cannot represent 0.1
exactly, so balances drift — and the drift compounds.

`bigint` stores the smallest currency unit as a whole number. TypeORM maps it to
a **string** in JS to avoid losing precision past 2^53, which is why
`totalAmount: string`. Convert at the edges, never mid-calculation.

## Append-only history

`OrderStatusHistory` is never updated or deleted.

`orders.status` holds only the current value. On its own it answers "where is
this order" but never "how did it get here" — and a cancelled order with no
reason and no actor is unauditable.

`OrdersService.transitionTo` is the only way a status changes, and it writes both
rows in one transaction so they cannot diverge.

## `data-source.ts` does double duty

It default-exports a `DataSource` for the TypeORM CLI **and** exports a
`registerAs` factory for Nest DI. One file means the app and the CLI can never
disagree about which database they target — two config files is the classic way
to generate a migration against the wrong schema.

## `synchronize` is never true

Not in development either. It silently drops columns to match the entity: on a
shared dev database that destroys a colleague's data, in production everyone's.

## Migrations

```bash
npm run migration:generate --name=add-invoice-table
npm run migration:run
npm run migration:revert     # undoes the LAST one only
npm run migration:show
```

`generate` needs a **live database at the current migration state** — it diffs
the entities against it, so run `migration:run` first.

Five rules:

1. **Never edit a migration that has run anywhere.** TypeORM records applied
   migrations by name; editing one means it is not re-applied on your machine but
   *is* applied in its new form on a fresh one, and schemas diverge silently.
2. **Always fill in `down()`.** A migration you cannot roll back is one you
   cannot deploy safely.
3. **Read what `generate` produced.** It is a diff tool, not an oracle. A column
   rename reliably comes out as DROP plus ADD, destroying the data. Rewrite as
   `ALTER TABLE ... RENAME COLUMN`.
4. **Drop enum types explicitly.** Postgres enums are schema objects; dropping a
   table leaves the type behind and the next run fails with "type already exists".
5. **Separate schema changes from data backfills.** A backfill holds locks for a
   long time; on its own it can be retried or run off-peak.

`1787616000000-init-schema.ts` was hand-written so the repository is complete
without a database. It is a faithful example of generated output.

## Transactions

Use one whenever a single logical operation writes more than one table:

```ts
return this.dataSource.transaction(async (manager) => {
  const order = await manager.save(orderInstance);
  await manager.save(manager.create(OrderStatusHistory, { ... }));
  return order;
});
```

Use `manager`, not the injected repository — the repository is outside the
transaction, and mixing them means half the writes do not roll back.

### Row locks

For read-check-write over a value that must not go negative:

```ts
const payment = await manager.findOne(Payment, {
  where: { id },
  lock: { mode: 'pessimistic_write' },
});
```

Without it, two concurrent refunds both read `refundedAmount = 0`, both decide
the full amount is available, and the customer is refunded twice. A
double-clicked button is enough to trigger it.

## Seeds

`npm run seed`. Every seed is idempotent (a count check), and `runner.ts` runs
them **sequentially in an explicit order** — permissions, then users, then
orders. An auto-discovering runner looks tidier right up to the first
foreign-key violation.

A seed must produce data the application itself could have produced:
`OrderSeed` writes status-history rows, because an order without them is
something the app can never create.

## Common mistakes

- `synchronize: true` to "just get going".
- Floats for money.
- Editing an already-applied migration.
- Committing a generated rename without reading it (DROP + ADD).
- Forgetting to drop enum types in `down()`.
- Mixing the injected repository with a transaction `manager`.
- Read-check-write without a lock.
- A seed that is not idempotent, or that writes data the app could not.
