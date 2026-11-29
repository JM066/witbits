# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**Witbits** is a Vite + React 19 + TypeScript app (React Router, TanStack Query, react-hook-form) backed by Supabase, styled with Tailwind CSS v4 and CSS Modules.

Scripts: `npm run dev`, `npm test`, `npm run type-check`, `npm run lint`, `npm run format` (Prettier, default settings), `npm run build`.

A Stop hook (`.claude/hooks/format-and-typecheck.sh`) formats changed files and type-checks at the end of each turn; type errors are sent back to Claude to fix.

## Commands

- Single test file: `npx vitest run src/App.test.tsx`
- Single test by name: `npx vitest run -t "recovers and renders"`
- Watch mode: `npm run test:watch`
- Node version is pinned in `.nvmrc`.

Path aliases (`vite.config.js` + `tsconfig.json`): `@/` → `src/`, plus `@components`, `@hooks`, `@api`, `@shared`.

## Styling

Tailwind CSS v4 via `@tailwindcss/vite`. Theme tokens live in `src/index.css` inside `@theme`:

- Colours: `primary`, `dark`, `subtle`, `muted`, `border`, `surface`, `background`, `error`, `accent`
- Font: `--font-sans`

Each token generates utilities (`bg-primary`, `text-dark`, `border-border`…) and a CSS variable (`var(--color-primary)`).
Global defaults (body, headings, focus ring) are in `@layer base` in `src/index.css`, so module classes always override them.

Components use CSS Modules with Tailwind:

- Every `*.module.css` starts with `@reference` pointing to `src/index.css` (relative path — adjust depth to the file's location).
- Do NOT apply Tailwind classes directly in JSX unless it's a single class. When an element needs multiple classes, combine them into a named CSS Module class using `@apply`.
- Write flat selectors, not nested ones. Prefer one class per element (`.title`, not `.dialog .header .title`) — CSS Modules already scope class names.
- Combine selectors only when it means something: a state or variant on the same element (`.button.primary`, `.button:focus-visible`), an element that can't take a class (`.header a`), or extra specificity to override another module's class on the same element (comment why).
- Animations from `@apply` need their keyframes generated globally (CSS Modules hash `@keyframes` names) — add them to `@source inline(...)` in `src/index.css`.

## Component structure

Components in `src/components/views` and `src/shared/components` use one folder per component:

```
Button/
- index.ts            export { default } from "./Button";
- Button.tsx
- Button.module.css
```

Import components by folder: `@/shared/components/Button`.

## Data flow

`src/api/*` → `src/hooks/api/*` → components.

- `src/api/types.ts`: the backend contract, one interface per domain (`CardsApi`, `LikesApi`), using app types only so the backend can be swapped.
- `src/api/<domain>.ts`: one object per domain implementing its interface (`export const cardsApi: CardsApi = {...}`). Reads forward `signal` with `.abortSignal(signal)`. Only `src/api/*` and `src/lib/supabase.ts` may import the Supabase client.
- `src/hooks/api/*`: TanStack Query hooks calling those objects (`cardsApi.getCards({ signal })`). Query keys: `["cards"]`, `["my-likes"]`.
- Adding an endpoint: use the `/new-api-hook` skill. Changing tables, policies or triggers: use the `/schema-change` skill.
- `src/lib/supabase.ts`: the single Supabase client. Its custom `fetch` adds an 8s timeout to every request, so API functions should not add their own.
- QueryClient defaults are in `src/main.tsx` (`retry: 1`, `staleTime` 30 min).
- Errors: `useCards` throws to the error boundary in `App.tsx` (`ErrorFallback` with Retry) only when there is no cached data.
- `EventCard` is an ambient global type in `src/data.d.ts` (no import needed).

## Supabase

- Env vars go in `.env.local`: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (publishable key only, never the secret/service_role key).
- `supabase/schema.sql` is the source of truth for tables, RLS policies and triggers. Apply schema changes to the live project **and** record them in `schema.sql`.
- `supabase/seed.sql` is a small fixed sample for fresh databases, not a copy of production. Production content is edited in the Supabase dashboard.
- `cards`: read-only for clients (RLS select only).
- Likes: one row per user per card in `card_likes` (RLS: users read/insert/delete only their own). `cards.likes` is kept in sync by the `sync_card_likes` trigger. Clients must never write `cards.likes`.
- Users are signed in anonymously and lazily, on the first like (`ensureSession` in `src/api/likes.ts`). Anonymous users have the `authenticated` role, so policies for real-account-only data must also check `auth.jwt() ->> 'is_anonymous'`.
- Like toggling is optimistic (`useToggleLike`): `onMutate` cancels in-flight queries and patches the cache, `onError` rolls back, `onSettled` refetches.

## Testing

Vitest + jsdom + Testing Library + MSW (`src/setupTests.js`).

- MSW has no default handlers and `onUnhandledRequest: "error"`; each test registers what it needs with `server.use(...)`.
- Tests use a fake Supabase URL `http://supabase.test` (set in `vite.config.js`), e.g. `http://supabase.test/rest/v1/cards`.
- `public/images.json` is the card fixture.

## Routing

`src/AppRoutes.tsx`: `Layout` (header + `<Outlet />`) wraps `/` (`App`, the card catalog), `/login` and `/signup` (both lazy-loaded). `react-hook-form` is only used by the Login and SignUp pages; `vite.config.js` keeps it out of the vendor chunk so it ships with those routes.
