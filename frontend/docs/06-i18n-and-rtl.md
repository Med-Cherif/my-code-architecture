# 06 — i18n and RTL

`react-i18next` with an http backend. Two languages: **English** and **Arabic**,
which means the app must work right-to-left.

## Setup

```ts
i18n.use(Backend).use(LanguageDetector).use(initReactI18next).init({
  fallbackLng: "en",
  supportedLngs: ["en", "ar"],
  load: "languageOnly",
  backend: { loadPath: "/locales/{{lng}}.json" },
  interpolation: { escapeValue: false },
  debug: import.meta.env.DEV,
});
```

Translations are **fetched at runtime** from `public/locales/`, not bundled.
Consequences:

- A new key must be added to **both** files or that language silently falls back
  to English.
- Copy can be corrected by editing a static asset, without a rebuild.
- `debug: true` in development logs every missing key — the fastest way to catch
  a typo in a key name.

`load: "languageOnly"` collapses `en-GB` to `en`, so there is no file per
regional variant. `escapeValue: false` is correct because React already escapes
everything it renders.

## Key naming

Keys are **kebab-cased full English sentences**:

```json
"invite-your-first-team-member-to-get-started": "Invite your first team member to get started."
```

Verbose, but it means a key is readable at the call site and a missing
translation degrades into something close to correct English rather than
`page.section.cta.label`.

Two nested namespaces, because they are enumerated programmatically:

```json
"statuses": { "active": "Active", "suspended": "Suspended" },
"roles":    { "owner": "Owner", "manager": "Manager" },
"errors":   { "error-occurred-try-again": "..." }
```

which is what allows `t(\`statuses.${status}\`)` in a badge.

Everything under `errors.` is special: `FormMessage` translates any message with
that prefix (see `05-forms-and-validation.md`).

## Pluralisation

```json
"you-will-be-signed-out-in-seconds": "You will be signed out in {{count}} second.",
"you-will-be-signed-out-in-seconds_other": "You will be signed out in {{count}} seconds."
```

Pass `{ count }` and i18next picks the form. `intl-pluralrules` is imported in
`i18n.ts` as a polyfill — Arabic has six plural categories, and getting that
right without it is not worth attempting.

## Translating outside a component

Table columns live at module scope so the array is not recreated on every render.
That means no hooks, so no `t()`. Use the `<Trans>` **component** instead:

```tsx
export const userColumns: ColumnDef<User>[] = [
  { id: "name", header: () => <Trans i18nKey="name" />, cell: ... },
];
```

## RTL

Direction is **derived**, never stored:

```ts
export const useDir = (): Dir => {
  const { i18n } = useTranslation();
  return i18n.language.startsWith("ar") ? "rtl" : "ltr";
};
```

A separate `direction` state would be a second source of truth guaranteed to
drift. It is applied once, in `App.tsx`:

```tsx
useEffect(() => {
  document.documentElement.lang = i18n.language;
  document.documentElement.dir = dir;
}, [i18n.language, dir]);
```

Setting `dir` on `<html>` is what makes every logical Tailwind utility resolve to
the correct physical side. Get that one line right and most of the app flips for
free.

### Use logical utilities

| Physical (breaks RTL) | Logical (correct) |
|---|---|
| `ml-4` / `mr-4` | `ms-4` / `me-4` |
| `pl-2` / `pr-2` | `ps-2` / `pe-2` |
| `left-3` / `right-3` | `start-3` / `end-3` |
| `text-left` / `text-right` | `text-start` / `text-end` |

Grep for `ml-`, `mr-`, `left-`, `right-` when reviewing; each is a latent RTL bug.

### What logical properties do NOT fix

**Directional icons.** A chevron pointing "forward" points the other way in
Arabic:

```tsx
<LuChevronRight className="rtl:rotate-180" />
```

**Anchored components.** Anything that picks a side needs the direction passed in:

```tsx
<Sidebar side={dir === "rtl" ? "right" : "left"} />
<Pagination dir={dir} ... />
```

**Data that is always LTR.** Phone numbers, emails, references and amounts stay
left-to-right even in an RTL layout, or the punctuation lands in the wrong place:

```tsx
<Input dir="ltr" />                      {/* phone, email, reference */}
<TableCell dir="auto">{value}</TableCell> {/* let the browser decide per value */}
```

`dir="auto"` is the right default for user-generated text of unknown language —
`DataTable` already applies it to every cell.

## Adding a language

1. Add the code to `supportedLngs` in `src/i18n.ts`.
2. Add `public/locales/<code>.json` — copy `en.json` and translate.
3. Add an entry to the `languages` array in `common/components/LanguageDialog.tsx`.
4. If it is RTL, extend `useDir()`.

## Common mistakes

- Adding a key to `en.json` only. Silent English fallback.
- Prose in a zod schema instead of an `errors.` key.
- `ml-`/`mr-` instead of `ms-`/`me-`.
- Forgetting `rtl:rotate-180` on a directional icon.
- Letting a phone number or reference inherit RTL — always `dir="ltr"`.
- `t()` at module scope. Use `<Trans>`.
