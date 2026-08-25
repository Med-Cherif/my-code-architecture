# `src/_template/`

Copy this folder, rename it, and replace `Thing` / `thing` throughout.

Not imported by `AppModule` — it exists to be duplicated. It does compile, which
keeps it honest as the conventions evolve.

```
things.module.ts       registers only the repositories this module owns
things.controller.ts   thin; one delegation per method
things.service.ts      all the logic
dto/get-things.dto.ts  extends PaginationDto
docs/things.swagger.ts one Api<Action>() decorator per handler
```

## Checklist for a new module

1. Copy `_template/` to `src/<name>/`, rename `Thing` to your noun.
2. Add the entity in `src/entity/` and export it from `entity/index.ts`.
3. `npm run migration:generate --name=add-<name>-table`, then **read the output**
   before committing it.
4. Add domain exceptions in `src/exceptions/<name>.exceptions.ts` and their codes
   to `common/enums/error.enums.ts`.
5. Write one `Api<Action>()` decorator per handler in `docs/`.
6. Add permissions to `permissions/permissions.constants.ts` **and** the frontend
   enum, then re-run `npm run seed`.
7. Register the module in `app.module.ts`.
8. `npm run build`.

## The rules the template encodes

- **`getDetails(options)`** is the fetch-or-throw primitive. Take raw
  `FindOneOptions` so the caller chooses scoping and relations.
- **`create()` then `save()`** — never `save(dto)`, which writes nulls over
  columns the DTO omitted.
- **The controller wraps with `{ data }`, the service returns raw.** Paginated
  endpoints are the exception: return the `filterWithFind` result unwrapped.
- **Throw domain exceptions**, never a bare `Error`. A bare Error becomes a 500
  with no `errorCode`, and the client cannot react to it.
- **`ParseUUIDPipe` on every id param**, so a malformed id is a clean 400 rather
  than a Postgres cast error surfacing as a 500.
- **`@Permissions()` per route**: view for reads, edit for writes.
- **Specific routes before generic ones.** `/stats` and `/:id/action` must be
  declared above `/:id`.
- **Register only your own repositories.** Cross-module access goes through the
  owning service.

See `docs/10-adding-a-module.md`.
