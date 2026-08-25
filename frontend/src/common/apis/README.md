# `common/apis/`

One file: the shared axios instance.

**Endpoints do not go here.** Each feature declares its own in
`<feature>/apis/requests.ts`. This folder owns only what is true of *every*
request.

## What `http-client.ts` does

1. Attaches the bearer access token.
2. Attaches a persisted `x-device-id`, so the backend can bind a session to a device.
3. On a 401, refreshes the token **once** and replays every request that raced it.
4. On refresh failure, flips `sessionStatus` in the auth store.

## The two details worth understanding

**A second axios instance.** `refreshHttpClient` has no interceptors. Calling
`/auth/tokens/refresh` through the main client would re-enter the response
interceptor and recurse forever.

**The failed queue.** If five requests 401 at once, only the first refreshes;
the other four park in `failedQueue` and are replayed with the new token. Without
this, five parallel refresh calls race and four of them rotate a token that has
already been rotated — logging the user out.

## What it deliberately does NOT do

It does not normalise errors. Raw `AxiosError`s propagate so react-query can read
the status code and decide whether to retry. Normalising happens at the call site
via `common/utils/error.utils.ts`.

See `docs/03-data-layer.md`.
