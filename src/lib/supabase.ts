import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Add them to .env.local (Supabase dashboard → Project Settings → API).",
  );
}

// fetch never times out on its own, so a hung connection would wait for minutes.
// Every Supabase request (queries, likes, sign-in) gets this ceiling; a caller's
// own signal, e.g. TanStack's, can still cancel it sooner.
const REQUEST_TIMEOUT_MS = 8000;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  global: {
    fetch: (input, init) => {
      const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
      return fetch(input, {
        ...init,
        signal: init?.signal
          ? AbortSignal.any([init.signal, timeout])
          : timeout,
      });
    },
  },
});
