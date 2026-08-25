# `src/database/`

Two files, and deliberately only two.

## `data-source.ts` does double duty

It exports **both**:

- `export default dataSource` — what the TypeORM CLI loads. Every `migration:*`
  script points here.
- `export const typeormConfig = registerAs('typeorm', ...)` — what Nest DI reads.

One file means the app and the CLI can never disagree about which database they
target or which entities exist. Two separate config files is the classic way to
generate a migration against the wrong schema.

## `synchronize` is never true

Not in development either. It silently drops columns to match the entity: on a
shared dev database that destroys a colleague's data, in production it destroys
everyone's. Schema changes go through migrations, which are reviewable and
reversible.

## `forRootAsync`, not `forRoot`

So the options resolve **after** `ConfigModule` has validated the environment.
The synchronous form can be constructed first and connect with undefined
credentials, producing a confusing driver error instead of the clear zod message.

## Entities are listed, not globbed

`Object.values(entities)` from the barrel. A glob resolves differently under
ts-node and compiled `dist`, and its failure mode is an empty schema rather than
an error.

## Related paths

| Path | Holds |
|---|---|
| `src/entity/` | entity classes |
| `src/migrations/` | generated migrations |
| `src/seed/` | the seed runner |
