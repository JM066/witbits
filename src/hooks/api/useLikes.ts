import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getMyLikedCardIds, likeCard, unlikeCard } from "@api/likes";

const MY_LIKES_KEY = ["my-likes"];
const CARDS_KEY = ["cards"];
const TOGGLE_LIKE_KEY = ["toggle-like"];

export function useMyLikes() {
  return useQuery({
    queryKey: MY_LIKES_KEY,
    queryFn: ({ signal }) => getMyLikedCardIds({ signal }),
    select: (ids) => new Set(ids),
  });
}

interface ToggleLike {
  cardId: string;
  liked: boolean;
}

export function useToggleLike() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: TOGGLE_LIKE_KEY,
    mutationFn: ({ cardId, liked }: ToggleLike) =>
      liked ? unlikeCard(cardId) : likeCard(cardId),

    // Update the heart and the count immediately; roll back if the request fails.
    onMutate: async ({ cardId, liked }) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: MY_LIKES_KEY }),
        queryClient.cancelQueries({ queryKey: CARDS_KEY }),
      ]);

      const previousLikes = queryClient.getQueryData<string[]>(MY_LIKES_KEY);
      const previousCards = queryClient.getQueryData<EventCard[]>(CARDS_KEY);

      queryClient.setQueryData<string[]>(MY_LIKES_KEY, (ids = []) =>
        liked ? ids.filter((id) => id !== cardId) : [...ids, cardId],
      );
      queryClient.setQueryData<EventCard[]>(CARDS_KEY, (cards) =>
        cards?.map((card) =>
          card.id === cardId
            ? { ...card, likes: Math.max(card.likes + (liked ? -1 : 1), 0) }
            : card,
        ),
      );

      return { previousLikes, previousCards };
    },

    onError: (error, _variables, context) => {
      console.error(error);
      queryClient.setQueryData(MY_LIKES_KEY, context?.previousLikes);
      queryClient.setQueryData(CARDS_KEY, context?.previousCards);
    },

    // Sync with the real counts, which include other visitors' likes. Wait for
    // the last pending toggle, so a refetch doesn't undo a newer optimistic update.
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: TOGGLE_LIKE_KEY }) > 1) return;
      void queryClient.invalidateQueries({ queryKey: MY_LIKES_KEY });
      void queryClient.invalidateQueries({ queryKey: CARDS_KEY });
    },
  });
}
