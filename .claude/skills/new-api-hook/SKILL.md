---
name: new-api-hook
description: Add a backend call to Witbits end to end - contract in src/api/types.ts, Supabase implementation in src/api/<domain>.ts, TanStack Query hook in src/hooks/api, and an MSW test. Use whenever the app needs to read or write new data from the backend.
---

# Add a backend call

Read `src/api/types.ts`, the matching `src/api/<domain>.ts` and `src/hooks/api/use<Domain>.ts` first, and copy their style. `cards` and `likes` are the reference implementations.

If the call needs a new table, column, policy or trigger, do the `/schema-change` skill first.

## 1. Contract: `src/api/types.ts`

Add the method to the domain's interface, or add a new `<Domain>Api` interface for a new domain.

- App types only (`src/data.d.ts`), never Supabase types.
- Reads take `opts?: RequestOptions` last. Writes return `Promise<void>` unless the caller needs the result.
- Comment only behaviour that would surprise a reader (like `likeCard`'s).

## 2. Implementation: `src/api/<domain>.ts`

Add the method to the `export const <domain>Api: <Domain>Api = { ... }` object, or create the file for a new domain.

- No parameter annotations; types come from the interface.
- Reads: `if (signal) query = query.abortSignal(signal);`. No timeouts (the client has one).
- On failure: `throw new Error(\`Failed to <action>: ${error.message}\`)`, never a default value (see the contract in `types.ts`).
- Writes that need a user call `ensureSession()` first (see `likes.ts`). Never write trigger-maintained columns like `cards.likes`.
- Helpers stay unexported and out of the interface.

## 3. Hook: `src/hooks/api/use<Domain>.ts`

- Queries: `queryFn: ({ signal }) => <domain>Api.method({ signal })`. Reuse existing query keys (`["cards"]`, `["my-likes"]`) as module constants; add a new key only for new data.
- Mutations that change visible data follow `useToggleLike`: `onMutate` cancels the affected queries and patches the cache, `onError` rolls back from the saved context, `onSettled` invalidates.
- Components import only hooks, never `@api/*` or `@/lib/supabase`.

## 4. Test

Add one test for the user-visible behaviour, in the test file of the component that uses the hook. Keep it to the essentials: the success path, plus the failure path if the UI handles it.

- Register handlers per test with `server.use(...)` from `src/test/mocks/server.ts`; there are no defaults and unhandled requests fail.
- URLs use the fake host: `http://supabase.test/rest/v1/<table>`.
- Render with a fresh `QueryClient` with `retry: false` (see `renderApp` in `src/App.test.tsx`).

## 5. Verify

Run `npm run type-check`, `npm run lint` and `npm test`, and report the results.
