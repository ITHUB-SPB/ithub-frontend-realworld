import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import type { User } from "@repo/contract";

export const storageKey = "jwtToken";
export const userKey = (token: string) => ["current-user", token];

export function useSession() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return async (user: User | null) => {
    const previousToken = localStorage.getItem(storageKey);
    if (previousToken && previousToken !== user?.token) {
      queryClient.removeQueries({ queryKey: userKey(previousToken) });
    }
    if (user) {
      localStorage.setItem(storageKey, user.token);
      queryClient.setQueryData(userKey(user.token), { user });
    } else {
      localStorage.removeItem(storageKey);
    }
    await router.invalidate();
  };
}
