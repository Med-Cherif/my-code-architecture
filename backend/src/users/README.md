# `src/users/`

Team members. **The reference module** — every other one follows these shapes.

```
users.module.ts       registers ONLY the User repository
users.controller.ts   thin; one delegation per method
users.service.ts      all the logic
dto/                  create / update / get
docs/users.swagger.ts the error catalogue
```

## Read `users.service.ts` for four idioms

**1. `getDetails(options: FindOneOptions<User>)` — the fetch-or-throw primitive.**

It takes raw TypeORM options rather than an id, which looks over-general until
you need it: the *caller* chooses the scoping and the relations. One method then
serves "by id", "by id within this tenant" and "by id with permissions loaded",
instead of three near-identical variants that each must remember to throw.

**2. Uniqueness checks run in parallel and report every clash.**

Sequential checks return the first conflict only, so a user submitting a
duplicate email *and* phone fixes one, resubmits, and is told about the other.
`UserDuplicateFieldsException` carries `details.duplicatedFields`, which the
frontend maps straight onto form inputs.

**3. Load, merge, save — never `save(dto)`.**

`save` with a partial object happily writes nulls over columns the DTO omitted.
Merging onto the loaded entity leaves absent fields untouched, which is what
PATCH means.

**4. A status change is not just a flag.**

Suspending also revokes every session. The flag alone changes nothing for someone
already holding a valid access token — they keep working until it expires.

## The DTOs

`UpdateUserDto` is **derived**, not rewritten:

```ts
class UpdateUserDto extends PartialType(OmitType(CreateUserDto, ['password']))
```

A hand-copied update DTO drifts — a field added to create gets forgotten. Both
helpers come from `@nestjs/swagger`, not `@nestjs/mapped-types`: only the swagger
versions carry `@ApiProperty` metadata across, so the docs stay complete.

Password strength rules live on **create and reset**, never on login. Validating
login against current policy locks out every user whose existing password
predates a tightening — with no way to reach the reset flow.

## Route ordering

`/stats` and `/:id/suspend` are declared **before** `/:id`. Matching is top-down,
so a generic `:id` route above them swallows `/users/stats` and tries to parse
"stats" as a UUID.

## Permissions

`users:view` for reads, `users:edit` for writes — per route, not per controller.
The owner is structurally protected: `assertModifiable` refuses to suspend,
modify or delete them, because doing so would lock everyone out.
