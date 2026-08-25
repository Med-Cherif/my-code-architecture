# `src/logging/`

```
logging.service.ts          winston wrapper
logging.module.ts           @Global; applies the middleware to every route
global-exception.filter.ts  where every error becomes an HTTP response
```

## The filter must be registered

`{ provide: APP_FILTER, useClass: GlobalExceptionFilter }` in `app.module.ts`.

Writing this file and forgetting to register it is a real mistake, and it is
exactly what happened in the project this pattern comes from: the filter sat
there looking correct while Nest used its default handler, so the `errorCode`
never reached the client and nobody noticed until they tried to branch on it.

## Correlation

`RequestLoggingMiddleware` assigns a `requestId`, echoes it in the
`x-request-id` response header, and includes it in every log line **and** every
error body. A user quoting the id from an error gets you every line that request
produced.

Applied to all routes here rather than per module, so a new module cannot forget
to be traced.

## Metadata as fields, not in the message

```ts
loggerService.log('Request completed', { requestId, statusCode, duration });
```

Interpolated values cannot be queried, grouped or graphed — you cannot ask "p95
duration for POST /orders" of a string.

## Redaction is not optional

A login request body contains a plaintext password; logged verbatim it lands in
the aggregator and in backups. Matching is by **substring**, so `newPassword`,
`confirmPassword` and `password_hash` are all caught without enumerating every
variant.

Err toward over-redaction: a needlessly redacted field costs nothing, the reverse
is a security incident.

## Levels

`error` for unhandled exceptions (with the stack), `warn` for handled domain
errors — a 404 means the system behaved correctly, and logging it at `error`
drowns the real ones.

See `docs/09-logging.md`.
