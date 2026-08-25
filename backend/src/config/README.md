# `src/config/`

Environment handling. Nothing else in the app touches `process.env`.

```
environment.validation.ts   the zod schema + validateEnvironment
config.service.ts           AppConfigService, a typed facade
config.module.ts            @Global, wires both into Nest
```

## Fail at boot, not at first use

`ConfigModule.forRoot({ validate: validateEnvironment })` runs the schema once at
startup and reports **every** problem at once:

```
Invalid environment configuration:
  - DB_HOST: Invalid input: expected string, received undefined
  - ACCESS_TOKEN_SECRET: Invalid input: expected string, received undefined
```

A typo in a production `.env` should crash on deploy, not surface as a 500 three
hours later when some code path finally reads it.

Nest uses the schema's **return value** as the config source, so the coerced
values — numbers, not strings — are what the app sees.

## Why zod here but class-validator elsewhere

Env vars arrive as a flat map of strings and need coercion with defaults, which
zod expresses cleanly. DTOs need decorator metadata that also feeds Swagger,
which is class-validator. Different jobs, different tools.

## Why the facade

```ts
configService.get('ACCES_TOKEN_SECRET')   // compiles, returns undefined
configService.accessTokenSecret           // does not compile if misspelled
```

Each variable is read in exactly one place, so renaming one is a single edit, and
`getOrThrow` makes a missing value an obvious error rather than `undefined`
quietly flowing into a JWT signature.

`@Global` because config is a genuine cross-cutting concern — one of the few
cases where that is the right call rather than laziness.
