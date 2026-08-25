# `src/entity/`

TypeORM entities. One file per table, `<name>.entity.ts`, re-exported from
`index.ts`.

Entities are **shared**, not owned by a feature module — `Payment` references
`Order`, and a circular module dependency would be the alternative. What IS
scoped per module is repository access: `TypeOrmModule.forFeature([Order])` in
`OrdersModule` means only that module can inject an Order repository.

## `CoreEntity`

Every entity extends it. Four decisions applied uniformly:

| Choice | Why |
|---|---|
| UUID primary key | Sequential ids leak volume and invite enumeration |
| `timestamptz` | Plain `timestamp` drops the offset; the same value then means different instants per deployment |
| Soft delete via `@DeleteDateColumn` | TypeORM excludes deleted rows automatically, and records stay auditable |
| Extends `BaseEntity` | A loaded entity can `softRemove()` itself without going back through a repository |

## Column conventions

- **Always declare `type:`.** Inference works until it does not, and the failure
  surfaces as a wrong column type in a generated migration.
- **`select: false` on secrets** (`User.passwordHash`). Otherwise a plain
  `findOne` loads the hash and one careless `return user` leaks it.
- **Explicit `@JoinColumn({ name })`** so the FK column name is stable rather
  than whatever TypeORM derives.
- **`onDelete`** is a decision, not a default. `CASCADE` where the child is
  meaningless alone (order items); `SET NULL` where the reference is an audit
  pointer that must survive the actor being deleted (`changedBy`).

## Money is `bigint` centimes

Never `float`, `double` or `real`. Binary floating point cannot represent 0.1
exactly, so balances drift. `bigint` stores the smallest unit as a whole number.

TypeORM maps `bigint` to a **string** in JS to avoid losing precision past 2^53,
which is why `totalAmount: string`. Convert at the edges, never mid-calculation.

## Append-only history

`OrderStatusHistory` is never updated or deleted. `orders.status` holds only the
current value; on its own it cannot answer how the order got there, who moved it
or why. `OrderService.transitionTo` writes both in one transaction so the pair
cannot diverge.
