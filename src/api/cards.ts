import { supabase } from "@/lib/supabase";

const CARD_COLUMNS =
  "id, title, created_at, updated_at, description, alt_description, categories, likes, url";

export async function getCards({
  signal,
}: { signal?: AbortSignal } = {}): Promise<EventCard[]> {
  let query = supabase
    .from("cards")
    .select(CARD_COLUMNS)
    .order("sort_order", { ascending: true });

  // TanStack's signal cancels the request when it's no longer needed;
  // the timeout lives in the Supabase client (src/lib/supabase.ts).
  if (signal) query = query.abortSignal(signal);

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to fetch cards: ${error.message}`);
  }

  return data;
}
