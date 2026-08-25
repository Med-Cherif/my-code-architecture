# `src/migrations/`

Every schema change, in order, checked in.

## Commands

```bash
npm run migration:generate --name=add-invoice-table    # diff entities vs database
npm run migration:create   --name=backfill-references  # empty file, for data changes
npm run migration:run
npm run migration:revert                               # undoes the LAST one only
npm run migration:show
```

`generate` needs a **live database at the current migration state**. It diffs the
entities against it, so run `migration:run` first — otherwise the diff includes
changes that are already applied.

## Rules

1. **Never edit a migration that has run anywhere.**
   TypeORM records applied migrations by name in the `migrations` table. Editing
   one means it is not re-applied on your machine but *is* applied in its new
   form on a fresh one, and the two schemas diverge silently. Write a new
   migration instead.

2. **Always fill in `down()`.**
   A migration you cannot roll back is one you cannot deploy safely. Generated
   migrations include it; hand-written data migrations often don't, which is
   exactly where it gets skipped.

3. **Read what `generate` produced before committing it.**
   It is a diff tool, not an oracle. A column rename reliably comes out as DROP
   plus ADD, which silently destroys the data. Rewrite those as
   `ALTER TABLE ... RENAME COLUMN`.

4. **Drop enum types explicitly.**
   Postgres enums are schema objects, not column attributes. Dropping a table
   leaves the type behind, and the next run fails with "type already exists".
   `1787616000000-init-schema.ts` shows the pattern.

5. **Separate schema changes from data backfills.**
   A backfill over a large table holds locks for a long time. In its own
   migration it can be retried or run off-peak without redoing the schema change.

## The initial migration

`1787616000000-init-schema.ts` was hand-written rather than generated, so the
repository is complete without needing a database first. It is a faithful example
of what `generate` produces — read it, then generate the next one normally.
