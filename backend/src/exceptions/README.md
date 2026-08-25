# `src/exceptions/`

Domain errors. One file per domain, all extending `BaseException`.

## Why not Nest's built-ins

`NotFoundException` carries a status and a message. That is not enough for a
translated client, which needs to know **which** not-found this was, and often
needs structured detail — which fields clashed — to attach errors to the right
inputs.

```ts
new BaseException(errorCode, message, statusCode, details?)
```

| Field | Audience |
|---|---|
| `message` | developers and logs. English. **Never shown to a user.** |
| `errorCode` | the client, which maps it to translated copy |
| `details` | forms, e.g. `{ duplicatedFields: ['email'] }` |

## Subclasses are zero-argument

```ts
throw new UserNotFoundException();
throw new UserDuplicateFieldsException(['email', 'phone']);
```

Better than assembling a status, a code and a message at every call site — and it
guarantees the same condition is reported identically everywhere. When something
genuinely varies it becomes a constructor parameter, so the variable part is
explicit and the rest stays fixed.

## Codes are a public API

`common/enums/error.enums.ts` holds the vocabulary, and the frontend switches on
those exact strings. Adding a value is safe; renaming one breaks the client
silently, in whichever language the user is reading.

**Never throw a bare `Error` from a service.** It becomes a 500 with no
`errorCode`, and the client can do nothing but show a generic message.

See `docs/06-errors-and-responses.md`.
