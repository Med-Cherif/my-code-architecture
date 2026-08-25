# `common/components/ui/`

The design system primitives. Copied from `react-shadcn-boilerplate` and kept
deliberately close to it — treat upstream as the source of truth for style.

Built on **Base UI** (`@base-ui/react`), not Radix.

## House rules

- **PascalCase filenames** (`Button.tsx`), unlike upstream shadcn.
- **No `forwardRef`.** React 19 passes `ref` as a normal prop.
- **`data-slot` on every part.** Styling keys off it: `*:data-[slot=select-value]:...`,
  `has-data-[slot=card-footer]:pb-0`.
- **Props from the primitive**: `ButtonPrimitive.Props`, `SelectPrimitive.Trigger.Props`,
  or `React.ComponentProps<"div">`. No hand-written `interface XProps`.
- **`cva` only where variants exist.** Simple parts just call `cn(...)`.
- **One trailing `export { ... }` block.** Named exports, no default.
- Icons from `react-icons/lu`, aliased on import: `LuChevronDown as ChevronDownIcon`.

## Base UI vs Radix

| Radix | Base UI |
|---|---|
| `asChild` | `render={<X />}` |
| `Portal > Overlay > Content` | `Portal > Backdrop > Popup` |
| `data-[state=open]` | `data-open` |
| `--radix-*` CSS vars | `--available-height`, `--anchor-width`, `--transform-origin` |

## Button API

Four independent axes resolved by `compoundVariants`, rather than shadcn's single
`variant`:

```tsx
<Button color="destructive" variant="outline" size="sm" radius="full" isLoading />
```

`isLoading` is built in: it disables the button and appends a spinner.

## Locally added

- `Dialog.tsx` — a centred modal. The boilerplate ships `AlertDialog` (blocking
  confirm) and `Sheet` (edge panel) but no plain dialog. Includes `DialogBody`,
  which scrolls so a long form never pushes the footer off-screen.
- `Form.tsx` — the react-hook-form binding. `FormMessage` translates any message
  starting with `errors.`, which is what lets zod schemas hold i18n keys instead
  of English prose.

See `docs/04-design-system.md`.
