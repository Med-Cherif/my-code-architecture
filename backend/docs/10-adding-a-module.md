# 10 — Adding a module

Worked example: adding `invoices`.

## 1. The entity

`src/entity/invoice.entity.ts`

```ts
@Entity({ name: 'invoices' })
export class Invoice extends CoreEntity {
  @Column({ type: 'varchar', unique: true })
  reference: string;

  @Column({ type: 'enum', enum: InvoiceStatus, default: InvoiceStatus.DRAFT })
  status: InvoiceStatus;

  @Column({ type: 'bigint' })          // integer centimes
  amount: string;

  @ManyToOne(() => Order, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'orderId' })
  order: Order;
}
```

Export it from `src/entity/index.ts` — `data-source.ts` builds its entity list
from that barrel.

Enums go in `src/common/enums/invoice.enums.ts`. If the entity has a status
workflow, declare the transition map there too.

## 2. The migration

```bash
npm run migration:run                                # get to the current state first
npm run migration:generate --name=add-invoices-table
```

**Read the generated file before committing it.** It is a diff tool, not an
oracle.

## 3. Exceptions and error codes

`src/common/enums/error.enums.ts`

```ts
INVOICE_NOT_FOUND = 'INVOICE_NOT_FOUND',
INVOICE_ALREADY_ISSUED = 'INVOICE_ALREADY_ISSUED',
```

`src/exceptions/invoice.exceptions.ts` — zero-argument subclasses of
`BaseException`, exported from `exceptions/index.ts`.

Add the same codes to the frontend `ErrorCodes` enum and give each an i18n key,
or the client falls back to a generic message.

## 4. Permissions

`src/permissions/permissions.constants.ts`

```ts
INVOICES_VIEW = 'invoices:view',
INVOICES_EDIT = 'invoices:edit',
```

Then add the pair to `EDIT_IMPLIES_VIEW`, add them to any role in
`DEFAULT_ROLE_PERMISSIONS`, mirror them in the frontend enum, and re-run
`npm run seed` so the catalogue rows exist.

## 5. The module

```bash
cp -r src/_template src/invoices
```

Rename `Thing` to `Invoice` throughout, then:

- **service** — `getDetails(options)` fetch-or-throw, `create()` then `save()`,
  `filterWithFind(...)` for list methods. Use a transaction if more than one
  table is written; a row lock for read-check-write over a balance.
- **controller** — thin, `ParseUUIDPipe` on ids, `@Permissions()` per route,
  specific routes above `/:id`.
- **dto/** — `GetInvoicesDto extends PaginationDto`; derive the update DTO from
  the create one.
- **docs/** — one `Api<Action>()` decorator per handler, built with
  `applyDecorators`.

## 6. Register it

`src/app.module.ts`

```ts
imports: [ ..., InvoicesModule ],
```

A module not listed here does not exist. The same is true of anything
cross-cutting — a filter, a guard, an interceptor.

## 7. Write the README

`src/invoices/README.md`: what the module does, anything non-obvious, and which
permissions gate what.

## 8. Verify

```bash
npm run build
npm run migration:run
npm run seed
npm run start:dev
```

Then check `/docs` renders the new endpoints with their error examples, and
exercise the failure paths — not just the happy one.

## Checklist

- [ ] entity extends `CoreEntity`, exported from `entity/index.ts`
- [ ] explicit `type:` on every column; money as `bigint` centimes
- [ ] `onDelete` chosen deliberately per relation
- [ ] migration generated, **read**, and `down()` verified
- [ ] error codes added to the enum **and** the frontend
- [ ] exceptions extend `BaseException`
- [ ] permissions added both sides, `EDIT_IMPLIES_VIEW` updated, seed re-run
- [ ] controller thin, `ParseUUIDPipe`, `@Permissions()` per route
- [ ] specific routes declared above `/:id`
- [ ] controllers wrap with `{ data }`; services return raw; lists unwrapped
- [ ] query DTO extends `PaginationDto`
- [ ] `@ValidateNested` paired with `@Type` on any nested DTO
- [ ] no client-supplied totals, ids or statuses
- [ ] module registered in `app.module.ts`
- [ ] README written
- [ ] `npm run build` clean
