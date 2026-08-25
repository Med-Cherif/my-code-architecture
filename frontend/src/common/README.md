# `common/`

Everything shared by more than one feature. If two features need it, it lives here.

If only ONE feature needs it, it belongs in that feature instead — premature
sharing is the main way a `common/` folder turns into a junk drawer.

| Folder | Holds |
|---|---|
| `adapters/` | Pluggable strategies for a hook (e.g. where `useSearch` persists state) |
| `apis/` | The axios instance. No endpoints — those live in each feature's `apis/requests.ts` |
| `components/` | `ui/` primitives plus shared compositions: `guards/`, `listing/`, `page/`, `statistics/` |
| `constants/` | Frozen values, chiefly `pathnames.ts` |
| `data/` | Static non-server data: nav links, pagination defaults, breakpoints |
| `hooks/` | Reusable behaviour: search state, debounce, disclosure, media query, direction |
| `interfaces/` | Cross-feature types: the API envelope, `CoreEntity`, error codes |
| `providers/` | App-wide React providers, composed by `main.provider.tsx` |
| `stores/` | Zustand stores for CLIENT state only. Server state belongs in react-query |
| `utils/` | Pure functions. No hooks, no JSX |

## The client-state / server-state line

`stores/auth.store.ts` holds `isAuth` — a boolean derived from localStorage.
It does **not** hold the current user. Identity comes from `profile`'s
react-query cache, because it is server state: it must be refetchable,
invalidatable, and able to go stale. Copying it into zustand would create a
second source of truth that silently drifts.

Rule of thumb: if the server owns it, react-query owns it.

## One deliberate inversion

`common/` is otherwise feature-agnostic, with one exception:
`components/guards/` imports from `profile`, `permissions` and `users`.

Authorization needs the current user, and the current user is server state owned
by a feature. Concentrating that coupling in six small files beats spreading it
across every feature that guards a route. `docs/01-architecture.md` explains the
alternatives that were rejected. If you are adding a seventh such import, the
rule is being stretched.
