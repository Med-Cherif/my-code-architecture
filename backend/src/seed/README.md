# `src/seed/`

Reference and bootstrap data. Run with `npm run seed`.

```
seed.interface.ts   the abstract base
runner.ts           explicit, ordered, sequential
*.seed.ts           one per concern
```

## Every seed must be idempotent

It runs on every fresh environment, and usually again after a schema change. The
convention is a count check at the top:

```ts
const count = await repository.count();
if (count > 0) {
  console.log('Users already seeded, skipping...');
  return;
}
```

`PermissionSeed` goes one better and inserts only the **missing** permissions, so
a value added to the enum later still lands on a database that was seeded before
it existed.

## Order is explicit, and sequential

```ts
await new PermissionSeed().run(dataSource);  // users reference these
await new UserSeed().run(dataSource);        // orders reference these as actors
await new OrderSeed().run(dataSource);
```

Not alphabetical, not auto-discovered, not `Promise.all`. An auto-discovering
runner looks tidier right up until the first foreign-key violation — which is
then intermittent and depends on filesystem ordering.

## A seed must produce data the app could have produced

`OrderSeed` writes status-history rows alongside each order. Skipping them would
create orders the application itself can never create, and the first developer to
open an order detail page would see an empty timeline and assume a bug.

## Never hardcode credentials

The owner password comes from `OWNER_PASSWORD`. A committed default reaches
production more often than anyone expects.

One thing to watch when writing a seed that hashes: hash **only** the password.
The reference project this pattern comes from accidentally argon2-hashed the
phone number as well, leaving the column unreadable and unsearchable.
