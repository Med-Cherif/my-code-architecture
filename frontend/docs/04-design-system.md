# 04 — Design system

Tailwind v4, configured **CSS-first**. There is no `tailwind.config.js` and no
`postcss.config`. Everything lives in `src/index.css`, wired through the
`@tailwindcss/vite` plugin.

## `index.css`, in order

```css
@import "tailwindcss";
@import "tw-animate-css";        /* animate-in, fade-in-0, zoom-in-95, ... */
@import "shadcn/tailwind.css";   /* data-open, data-closed, data-disabled variants */
@import "@fontsource-variable/inter";

@custom-variant dark (&:is(.dark *));

:root  { /* raw tokens, light  */ }
.dark  { /* raw tokens, dark   */ }

@theme inline { /* map raw tokens to Tailwind utilities */ }

@layer base { /* resets */ }
```

The order matters: `shadcn/tailwind.css` supplies the `data-open` / `data-closed`
/ `data-disabled` variants that the Base UI components rely on. That is the only
reason `shadcn` is a runtime dependency — the CLI is never used, components are
vendored and edited by hand.

## Tokens

Two layers, deliberately:

```css
:root { --primary: oklch(0.205 0 0); }              /* 1. the raw value */
@theme inline { --color-primary: var(--primary); }  /* 2. the utility */
```

Layer 1 is what you re-theme. Layer 2 is what generates `bg-primary`,
`text-primary`, `border-primary`. Overriding a colour means changing one line in
`:root`, and every utility follows.

Colours are **oklch**, which interpolates perceptually — `bg-primary/10` stays
the same hue instead of going muddy.

Beyond the stock shadcn palette this adds `success` and `warning`, each with a
`-foreground` pair.

### Radius

One knob:

```css
--radius: 0.625rem;
--radius-sm:  calc(var(--radius) - 4px);
--radius-lg:  var(--radius);
--radius-2xl: calc(var(--radius) + 8px);
```

Change `--radius` and the whole scale moves together.

## Always use semantic tokens

```tsx
<div className="bg-card text-card-foreground border-border" />   {/* yes */}
<div className="bg-white text-gray-900 border-gray-200" />       {/* no  */}
```

Raw palette colours do not respond to dark mode. Every `bg-*` should have its
matching `text-*-foreground`; the pairs are designed to be contrast-safe.

## Dark mode

A `.dark` class on `<html>`, matched by
`@custom-variant dark (&:is(.dark *))`. `common/stores/theme.store.ts` toggles it
and persists the choice, seeding from `prefers-color-scheme` on first visit.

None of the reference repos ever built the toggle — the CSS was fully there and
unused. This one wires it up.

## Component conventions

Base UI (`@base-ui/react`), not Radix.

- **No `forwardRef`.** React 19 passes `ref` as an ordinary prop.
- **`data-slot` on every part**, which is how components style each other:
  `*:data-[slot=select-value]:gap-1.5`, `has-data-[slot=card-footer]:pb-0`,
  `in-data-[slot=button-group]:rounded-lg`.
- **Props come from the primitive**: `ButtonPrimitive.Props`,
  `SelectPrimitive.Trigger.Props`, or `React.ComponentProps<"div">`.
- **`cva` only where variants exist.** Simple parts just call `cn(...)`.
- **Named exports in one trailing block.** No default exports for primitives.
- **Icons from `react-icons/lu`**, aliased at the import:
  `import { LuChevronDown as ChevronDownIcon } from "react-icons/lu"`.

### Base UI vs Radix

| Radix | Base UI |
|---|---|
| `asChild` | `render={<Button />}` |
| `Portal > Overlay > Content` | `Portal > Backdrop > Popup` |
| `data-[state=open]` | `data-open` |
| `--radix-popper-*` | `--available-height`, `--anchor-width`, `--transform-origin` |

For a polymorphic component with no matching primitive, use `useRender` +
`mergeProps` — see `Badge.tsx`.

## The Button API

Four orthogonal axes resolved by `compoundVariants`, rather than shadcn's single
`variant`:

```tsx
<Button color="destructive" variant="outline" size="sm" radius="full" isLoading>
```

- `color` — `primary | secondary | success | warning | destructive | default`
- `variant` — `solid | outline | ghost | link | muted`
- `size` — `sm | md | lg | icon-sm | icon-md | icon-lg`
- `radius` — `md | none | full`

`isLoading` disables the button and appends a spinner.

## Locally added components

- **`Dialog.tsx`** — the boilerplate ships `AlertDialog` (blocking confirm) and
  `Sheet` (edge panel) but no centred modal. `DialogBody` scrolls, so a long form
  never pushes the footer off-screen.
- **`Form.tsx`** — the react-hook-form binding. `FormMessage` translates any
  message starting with `errors.`, which is what allows zod schemas to hold i18n
  keys. See `05-forms-and-validation.md`.

## Bugs fixed while vendoring

Carried over from the source repo and worth knowing about if you diff against it:

1. `Field.tsx` imported `ui/label` and `ui/separator` in lowercase, and
   `InputGroup.tsx` imported `ui/button`. Fine on Windows, broken on any
   case-sensitive filesystem — which means CI.
2. `Combobox.tsx` passed `size="icon-xs"` to the plain `Button`, which has no
   such size (`InputGroupButton` does).
3. The vitest `setupFiles` path pointed at a file that does not exist.

## Common mistakes

- Raw palette colours instead of semantic tokens — breaks dark mode.
- `ml-`/`mr-`/`left-`/`right-` instead of `ms-`/`me-`/`start-`/`end-` — breaks RTL.
- Reaching for `asChild`. Base UI uses `render`.
- Editing a primitive to fit one screen. Add a variant, or wrap it locally.
