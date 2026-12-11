import type { User } from "@repo/contract";
import type { QueryClient } from "@tanstack/react-query";
import apiClient from "#/api/client";
import { ApiError } from "#/api/fetcher";

const storageKey = "records__access_token";
const currentUserKey = (accessToken: string) => ["current-user", accessToken] as const;

export function createAuth(queryClient: QueryClient) {
  return {
    async getSession() {
      const accessToken = localStorage.getItem(storageKey);
      if (!accessToken) return null;

      try {
        const user = await queryClient.fetchQuery({
          queryKey: currentUserKey(accessToken),
          queryFn: () => apiClient.auth.me({ accessToken }),
          staleTime: 30_000,
          retry: false,
        });

        return localStorage.getItem(storageKey) === accessToken ? { accessToken, user } : null;
      } catch (error) {
        if (localStorage.getItem(storageKey) !== accessToken) return null;

        if (error instanceof ApiError && [401, 403, 404].includes(error.status)) {
          localStorage.removeItem(storageKey);
          queryClient.removeQueries({ queryKey: currentUserKey(accessToken) });
          return null;
        }

        throw error;
      }
    },

    setUser(user: User | null) {
      const previousToken = localStorage.getItem(storageKey);
      if (previousToken && previousToken !== user?.token) {
        queryClient.removeQueries({ queryKey: currentUserKey(previousToken) });
      }

      if (user) {
        queryClient.setQueryData(currentUserKey(user.token), user);
        localStorage.setItem(storageKey, user.token);
      } else {
        localStorage.removeItem(storageKey);
      }
    },
  };
}

export type Auth = ReturnType<typeof createAuth>;
