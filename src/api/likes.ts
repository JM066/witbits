import { supabase } from "@/lib/supabase";
import type { LikesApi } from "./types";

// Postgres "unique_violation": the user already liked this card.
const ALREADY_LIKED = "23505";

// Signs the visitor in anonymously the first time they like something, so
// people who only browse never create an account.
async function ensureSession() {
  const { data } = await supabase.auth.getSession();
  if (data.session) return;

  const { error } = await supabase.auth.signInAnonymously();
  if (error) throw new Error(`Failed to sign in: ${error.message}`);
}

export const likesApi: LikesApi = {
  // Visitors who never liked anything have no session, so there is nothing to fetch.
  async getMyLikedCardIds({ signal } = {}) {
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) return [];

    // RLS only returns the current user's own likes.
    let query = supabase.from("card_likes").select("card_id");
    if (signal) query = query.abortSignal(signal);

    const { data, error } = await query;
    if (error) throw new Error(`Failed to fetch likes: ${error.message}`);

    return data.map((row) => row.card_id);
  },

  async likeCard(cardId) {
    await ensureSession();
    // user_id defaults to auth.uid() in the database.
    const { error } = await supabase
      .from("card_likes")
      .insert({ card_id: cardId });
    if (error && error.code !== ALREADY_LIKED) {
      throw new Error(`Failed to like card: ${error.message}`);
    }
  },

  async unlikeCard(cardId) {
    // RLS limits the delete to the current user's own like.
    const { error } = await supabase
      .from("card_likes")
      .delete()
      .eq("card_id", cardId);
    if (error) throw new Error(`Failed to unlike card: ${error.message}`);
  },
};
