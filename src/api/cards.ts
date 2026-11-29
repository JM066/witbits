import { supabase } from "@/lib/supabase";
import type { CardsApi } from "./types";

const CARD_COLUMNS =
  "id, title, created_at, updated_at, description, alt_description, categories, likes, url";

export const cardsApi: CardsApi = {
  async getCards({ signal } = {}) {
    let query = supabase
      .from("cards")
      .select(CARD_COLUMNS)
      .order("sort_order", { ascending: true });

    if (signal) query = query.abortSignal(signal);

    const { data, error } = await query;

    if (error) {
      throw new Error(`Failed to fetch cards: ${error.message}`);
    }

    return data;
  },
};
