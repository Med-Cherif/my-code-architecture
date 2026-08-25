# `src/swagger/`

```
swagger.setup.ts   DocumentBuilder + the two UIs
```

Per-module decorators live with their module, at
`<module>/docs/<module>.swagger.ts`.

Two UIs over **one** generated document, so they cannot disagree:

- `/docs` — Swagger UI, good for trying calls
- `/reference` — Scalar, nicer to read and search

Extracted out of `main.ts` so bootstrap stays about wiring the app rather than
describing it. Swagger config grows fast and drowns everything around it.

## One decorator per handler

Documenting inline means six `@ApiResponse` blocks above every handler, at which
point the decorators outweigh the code they describe and stop being maintained.

Instead each handler gets a single composed decorator in its module `docs/`
folder:

```ts
export function ApiLogin() {
  return applyDecorators(
    ApiOperation({ summary: 'Login', description: '...' }),

    ApiBody({ type: LoginDto }),

    ApiOkResponse({
      description: 'Authentication successful.',
      example: { data: { access_token: '', refresh_token: '' } },
    }),

    ApiUnauthorizedResponse({ description: 'Invalid email or password.' }),
  );
}
```

so the controller reads as one line of documentation per route:

```ts
@Post('login')
@ApiLogin()
async login(@Body() dto: LoginDto) { ... }
```

Naming is `Api<Action><Resource>`, matching the handler it decorates.

Keeping them beside the module means adding a failure mode to a service and
documenting it is one edit in one folder, rather than a trip to a central file
someone forgets.

## The bearer name must match

`addBearerAuth(..., 'accessToken')` here and `ApiBearerAuth('accessToken')`
inside each protected route decorator. If the two strings differ, the Authorize
button silently fails to apply to those routes — the docs look fine and every
request 401s.
