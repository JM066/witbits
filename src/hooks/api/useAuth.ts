import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "@api/auth";
import type { AuthUser } from "@api/types";

const SESSION_KEY = ["session"];
const MY_LIKES_KEY = ["my-likes"];

export function useCurrentUser() {
  const queryClient = useQueryClient();

  useEffect(
    () =>
      authApi.onAuthChange((user) => {
        const previous = queryClient.getQueryData<AuthUser | null>(SESSION_KEY);
        queryClient.setQueryData(SESSION_KEY, user);

        // Refetch likes when a different person is signed in. Skipped for the
        // anonymous sign-in on a first like, which useToggleLike already handles.
        const switched = previous !== undefined && previous?.id !== user?.id;
        const firstLike = previous === null && user?.isAnonymous;
        if (switched && !firstLike) {
          void queryClient.invalidateQueries({ queryKey: MY_LIKES_KEY });
        }
      }),
    [queryClient],
  );

  return useQuery({
    queryKey: SESSION_KEY,
    queryFn: () => authApi.getCurrentUser(),
    staleTime: Infinity,
  });
}

interface Credentials {
  email: string;
  password: string;
}

export function useSignIn() {
  return useMutation({
    mutationFn: ({ email, password }: Credentials) =>
      authApi.signIn(email, password),
  });
}

export function useStartSignUp() {
  return useMutation({
    mutationFn: (email: string) => authApi.startSignUp(email),
  });
}

export function useCompleteSignUp() {
  return useMutation({
    mutationFn: ({ email, password, code }: Credentials & { code: string }) =>
      authApi.completeSignUp(email, code, password),
  });
}

export function useSignOut() {
  return useMutation({
    mutationFn: () => authApi.signOut(),
  });
}
