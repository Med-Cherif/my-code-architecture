# 05 — Forms and validation

`react-hook-form` + `zodResolver` + a schema in `<feature>/schemas/`.

## The rule that shapes everything

**Validation messages are i18n keys, never prose.**

```ts
export const userSchema = z.object({
  name: z.string({ message: "errors.name-is-required" }).min(2, { message: "errors.name-is-too-short" }),
  email: z.email({ message: "errors.enter-a-valid-email-address" }),
});
```

A schema is a pure data structure that can be imported anywhere — including
outside React — so it cannot call `t()`. Translation happens at render time in
`FormMessage`, which treats the `errors.` prefix as its marker:

```tsx
const body =
  typeof raw === "string"
    ? raw.startsWith("errors.") ? t(raw, tFunctionOptions) : raw
    : props.children;
```

Anything without the prefix passes through verbatim, so a library-generated
message stays readable instead of rendering a missing-key placeholder.

### Interpolating bounds

```tsx
<FormMessage tFunctionOptions={{ min: 10 }} />
```

```json
"enter-a-valid-phone-number": "Enter a valid phone number ({{min}} digits minimum)."
```

The number lives in the schema and the sentence lives in the locale file, so
neither has to know the other.

## Anatomy of a form

```tsx
const form = useForm<UserFieldValues>({
  resolver: zodResolver(userSchema),
  defaultValues: { name: "", email: "", phone: "", role: UserRole.MANAGER },
});

<Form {...form}>
  <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
    <RootFormMessage />
    <FormField
      control={form.control}
      name="name"
      render={({ field }) => (
        <FormItem>
          <FormLabel>{t("name")}</FormLabel>
          <Input {...field} aria-invalid={!!form.formState.errors.name} />
          <FormMessage />
        </FormItem>
      )}
    />
  </form>
</Form>
```

- **`noValidate`** — zod owns validation. Without it the browser shows its own
  bubbles, in the wrong language, before zod ever runs.
- **`aria-invalid`** — the design system styles the error ring off this, and it
  is what screen readers announce.
- **`defaultValues` for every field** — an undefined default makes the input
  uncontrolled, and React warns loudly when the first value arrives.

## One component, two modes

`UserForm` takes an optional `user` prop: present means edit, absent means create.

```tsx
const isUpdate = !!user;
const mutation = isUpdate ? updateMutation : createMutation;
```

Two near-identical form components drift apart the moment a field is added to one
and forgotten in the other.

For an edit form, the record must be loaded **before** the form mounts —
`useForm` captures `defaultValues` on first render only. `UpdateUser.tsx` holds a
skeleton until the query resolves. Rendering early and calling `reset()` later
works but flashes empty inputs.

## Schema factories

When a rule depends on runtime data, export a function:

```ts
export const refundPaymentSchema = (maxAmount: number) =>
  z.object({
    amount: z.union([z.string(), z.number()])
      .transform((v) => (typeof v === "string" ? Number(v) : v))
      .refine((v) => v <= maxAmount, { message: "errors.amount-max" }),
  });

type Values = z.infer<ReturnType<typeof refundPaymentSchema>>;
```

### `.transform()` means TWO types

This is the subtle one. A transform makes the input and output shapes differ:

- `z.input<>` — what the form holds while typing (`amount` is a string)
- `z.output<>` — what `onSubmit` receives (`amount` is a number)

Both must be given to `useForm`:

```ts
useForm<RefundPaymentFieldValues, unknown, RefundPaymentValues>({ ... });

const onSubmit: SubmitHandler<RefundPaymentValues> = (values) => { ... };
```

Passing only one produces
`Type 'Resolver<...>' is not assignable to type 'Resolver<...>'`, because
react-hook-form assumes the field values and the submitted values match. Any
schema using `.transform()` or `.coerce` needs this.

## Cross-field rules need an explicit `path`

```ts
.refine((values) => values.password === values.confirmPassword, {
  message: "errors.passwords-do-not-match",
  path: ["confirmPassword"],   // without this the error attaches to the object
});                            // and no field renders it
```

## Server errors become field errors

A 409 for a duplicate email belongs under the email input, not in a toast the
user has to remember while scrolling back up:

```ts
case ErrorCodes.USER_DUPLICATE_FIELDS: {
  const duplicatedFields = errorDetails.details?.duplicatedFields ?? [];
  duplicatedFields.forEach((field) =>
    form.setError(field, { message: "errors.field-already-exists" }),
  );
  break;
}
```

This works because the backend returns a machine-readable `errorCode` plus
`details.duplicatedFields` rather than a prose message. See
`06-errors-and-responses.md` in the backend docs.

Anything unrecognised falls through to a generic toast. **Never render the
backend `message` directly** — it is untranslated developer text.

## Form-level errors

For failures that belong to no single field — bad credentials, a rejected
submission:

```ts
form.setError("root", { message: mapErrorCodeToMessageKey(getErrorCode(error)) });
```

`RootFormMessage` renders it above the fields, and it clears on the next submit.

## Common mistakes

- Prose instead of an i18n key in a schema. It will ship untranslated.
- Forgetting `noValidate`. Native browser bubbles in the wrong language.
- Missing a `defaultValue`, producing an uncontrolled-input warning.
- One type where a transform needs two — the `Resolver` assignability error.
- A `.refine()` without `path` — the error exists but nothing displays it.
- Rendering an edit form before its data has loaded.
- Showing the raw backend message to the user.
