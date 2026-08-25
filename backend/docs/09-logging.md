# 09 — Logging

Structured, correlated, and redacted.

## Why not `console.log`

It is unsearchable in production: no level, no timestamp, no way to connect the
five lines one request produced. Winston emits JSON so a log aggregator can
filter by `requestId` and reconstruct a request end to end.

## Metadata goes in fields, not the message

```ts
this.loggerService.log('Request completed', {
  requestId, method, url, statusCode, duration,
});
```

Not `` `Request ${id} completed in ${duration}ms` ``. Interpolated values cannot
be queried, grouped or graphed — you cannot ask "p95 duration for POST /orders"
of a string.

## Request correlation

`RequestLoggingMiddleware` assigns `randomUUID()` to every request and:

- attaches it to the request object
- echoes it in the `x-request-id` response header
- includes it in every log line
- includes it in every error body

That turns "a user says it failed" into a precise search: they quote the id from
the error, and you get every line that request produced.

Applied to all routes in `LoggingModule`, not per module, so a new module cannot
forget to be traced.

## Log on `finish`, not after `next()`

```ts
res.on('finish', () => {
  this.loggerService.log('Request completed', { statusCode: res.statusCode, duration: Date.now() - startTime });
});
```

At the point `next()` returns, the handler has usually not finished — the status
code and duration would both be wrong.

## Redaction is not optional

A login request body contains a plaintext password. Logged verbatim, that
password is now in the aggregator, in backups, and visible to anyone with read
access to either.

Matching is by **substring**, so `newPassword`, `confirmPassword` and
`password_hash` are all caught without enumerating every variant:

```ts
const SENSITIVE_FIELDS = ['password','token','secret','authorization','cookie','pin','otp','hash'];

if (SENSITIVE_FIELDS.some((field) => key.toLowerCase().includes(field))) {
  sanitized[key] = '[REDACTED]';
}
```

Err toward over-redaction. A redacted field that did not need it costs nothing;
the reverse is a security incident.

Add to this list whenever a new sensitive field appears — a national id, a card
number, a bank account.

## Levels

| Level | Used for |
|---|---|
| `error` | unhandled exceptions, with the stack |
| `warn` | handled domain errors (a 404, a 409) — expected, but worth counting |
| `log` | request in / request out |
| `debug` | development detail; suppressed in production by the level threshold |

`GlobalExceptionFilter` follows this: a `BaseException` is a `warn` because the
system behaved correctly, while an unhandled exception is an `error` with its
stack.

## What never reaches the client

The 500 response carries a generic message. The stack goes to the log only — an
internal message can leak table names, file paths or query fragments, and the
`requestId` is enough to connect the two.

## Common mistakes

- `console.log` in a service.
- Interpolating metadata into the message string.
- Logging a request body without redaction.
- Logging after `next()` instead of on `finish`.
- Logging expected domain errors at `error` level, drowning the real ones.
- Returning a stack trace to the client.
