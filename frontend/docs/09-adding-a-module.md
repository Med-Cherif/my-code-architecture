# 09 — Adding a module

Worked example: adding an `invoices` feature.

## 1. Copy the template

```bash
cp -r src/_template src/invoices
```

Rename `thing` → `invoice` and `Thing` → `Invoice` throughout. Delete any
subfolder you do not need — an empty `hooks/` is noise.

## 2. Types first

`src/invoices/interfaces/invoice.d.ts`

```ts
import type { CoreEntity } from "@/common/interfaces/core-entity";

export enum InvoiceStatus {
  DRAFT = "draft",
  SENT = "sent",
  PAID = "paid",
}

export interface Invoice extends CoreEntity {
  reference: string;
  status: InvoiceStatus;
  amount: number;      // integer centimes
}
```

Enums go in the `.d.ts` and are imported with the extension:
`from "../interfaces/invoice.d"`. See `02-module-anatomy.md`.

## 3. The three api files

`apis/keys.ts` — copy the factory, rename. Every level a function; each extends
the one above.

`apis/requests.ts` — lists return `response.data`, singles return
`response.data.data`.

`apis/queries.ts` — `placeholderData: (prev) => prev` on lists,
`enabled: !!id` on details, invalidate on mutations. **No toasts.**

## 4. Status vocabulary

`data/invoice-statuses.data.ts`

```ts
export const invoiceStatuses = [
  { value: InvoiceStatus.DRAFT, label: "statuses.draft", color: "secondary" },
  { value: InvoiceStatus.PAID,  label: "statuses.paid",  color: "success" },
] as const;
```

`label` is an i18n key. Add a `components/InvoiceStatusBadge.tsx` that reads it,
so the status-to-colour mapping exists once.

## 5. Permissions

`permissions/interfaces/permission.d.ts`

```ts
export enum PermissionResource { ..., INVOICES = "invoices" }
export enum Permission {
  ...,
  INVOICES_VIEW = "invoices:view",
  INVOICES_EDIT = "invoices:edit",
}
```

Then `permissions/data/permission.data.ts` → add to `permissionResourceActions`,
and **add the same values to the backend enum**. Skipping the backend means
offering an action the server will reject.

## 6. Paths

`common/constants/pathnames.ts`

```ts
invoices: "/invoices",
invoiceDetails: (id: string) => `/invoices/${id}`,
```

Never hardcode a URL anywhere else.

## 7. The listing page

Copy `users/pages/Users.tsx` and swap the nouns. Keep:

- `useSearch` with a `resetMap` entry per filter
- `data = defaultPaginatedData` as the destructuring default
- the `isPending` / `isError` short-circuits
- all three empty states

## 8. Routes

`src/App.tsx`

```tsx
const Invoices = lazy(() => import("@/invoices/pages/Invoices"));

{
  path: pathnames.invoices,
  element: (
    <ProtectedRoute>
      <PermissionRoute permissions={[Permission.INVOICES_VIEW]}>
        <Invoices />
      </PermissionRoute>
    </ProtectedRoute>
  ),
},
```

`ProtectedRoute` outside, `PermissionRoute` inside. Always `lazy()`.

Note that create/edit routes usually need `INVOICES_EDIT`, not `INVOICES_VIEW` —
the gate is per route, not per feature.

## 9. Navigation

`common/data/nav.data.tsx`

```tsx
{ label: "invoices", href: pathnames.invoices, Icon: LuFileText,
  permissions: [Permission.INVOICES_VIEW] },
```

The permissions here **must** match the route guard. The sidebar filters itself
with the same rule, so a mismatch means a visible link that bounces the user.

## 10. Translations

Add every key to **both** `public/locales/en.json` and `ar.json`. A key present
in only one falls back to English silently.

Do not forget the nested namespaces: `statuses.draft`, `statuses.paid`, and any
new `errors.*` used by the schema.

## 11. Write the README

`src/invoices/README.md`: what the feature does, anything non-obvious, and which
permissions gate what. Ten lines is plenty.

## 12. Verify

```bash
npm run build   # tsc -b && vite build
npm run lint
```

`noUnusedLocals` and `noUnusedParameters` are on, so the build catches unused
imports, half-wired components and dead props. It is a real check, not a
formality.

## Checklist

- [ ] `_template` copied and renamed
- [ ] enums in `.d.ts`, imported with `.d`
- [ ] exactly three files in `apis/`
- [ ] `placeholderData` on list queries
- [ ] no toasts in mutation hooks
- [ ] permissions added to frontend **and** backend enums
- [ ] paths in `pathnames.ts`
- [ ] routes wrapped in `ProtectedRoute` (+ `PermissionRoute`), imported `lazy()`
- [ ] nav permissions match route permissions
- [ ] i18n keys in `en.json` **and** `ar.json`
- [ ] logical Tailwind utilities (`ms-`/`me-`), `dir="ltr"` on references and numbers
- [ ] README written
- [ ] `npm run build` and `npm run lint` clean
