// Hooks depend only on these interfaces. Implementations must throw an Error
// on failure (the error boundary and optimistic rollbacks rely on it).

export interface RequestOptions {
  signal?: AbortSignal;
}

export interface CardsApi {
  getCards(opts?: RequestOptions): Promise<EventCard[]>;
}

export interface LikesApi {
  getMyLikedCardIds(opts?: RequestOptions): Promise<string[]>;
  // Liking an already-liked card is not an error.
  likeCard(cardId: string): Promise<void>;
  unlikeCard(cardId: string): Promise<void>;
}
