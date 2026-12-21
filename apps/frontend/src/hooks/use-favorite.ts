import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouteContext } from "@tanstack/react-router";
import type { Article } from "@repo/contract";
import apiClient from "#/api/client";

export function useFavorite(article: Article) {
  const { user } = useRouteContext({ from: "__root__" });
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (token: string) =>
      apiClient.articles.favorite(article.slug, token, article.favorited),
    onSuccess: (data, token) => {
      queryClient.setQueryData(["article", token, article.slug], data);
      return queryClient.invalidateQueries({ queryKey: ["articles"] });
    },
  });

  return {
    error: mutation.error,
    pending: mutation.isPending,
    toggle: () => {
      if (user) mutation.mutate(user.token);
      else void navigate({ to: "/login" });
    },
  };
}
