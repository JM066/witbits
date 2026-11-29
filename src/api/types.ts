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

export interface AuthUser {
  id: string;
  email: string | null;
  isAnonymous: boolean;
}

// Auth errors carry a message that can be shown to the user as is.
export interface AuthApi {
  getCurrentUser(): Promise<AuthUser | null>;
  // Returns an unsubscribe function.
  onAuthChange(callback: (user: AuthUser | null) => void): () => void;
  signIn(email: string, password: string): Promise<void>;
  // Sign-up upgrades the anonymous user so their likes are kept. The first
  // step emails a code; the second verifies it and sets the password.
  startSignUp(email: string): Promise<void>;
  completeSignUp(email: string, code: string, password: string): Promise<void>;
  signOut(): Promise<void>;
}
