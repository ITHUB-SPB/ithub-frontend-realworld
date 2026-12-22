import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient, type UseQueryResult } from "@tanstack/react-query";
import type { Article, MultipleArticlesResponse } from "@repo/contract";
import { ArticleCard } from "@repo/ui";
import apiClient from "#/api/client";
import { Errors } from "./errors";

export function useFavorite(article: Article, token: string | null) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (accessToken: string) =>
      apiClient.articles.favorite(article.slug, accessToken, article.favorited),
    onSuccess: async (data) => {
      queryClient.setQueryData(["article", article.slug, token], data);
      await queryClient.invalidateQueries({ queryKey: ["articles"] });
    },
  });
  return {
    isPending: mutation.isPending,
    error: mutation.error,
    toggle: () => (token ? mutation.mutate(token) : navigate({ to: "/login" })),
  };
}

export function ArticleList({
  query,
  token,
  username,
}: {
  query: UseQueryResult<MultipleArticlesResponse>;
  token: string | null;
  username?: string;
}) {
  if (query.isPending) return <p>Loading articles...</p>;
  if (query.isError) return <Errors messages={[query.error.message]} />;

  if (!query.data.articles.length)
    return <div className="empty-feed-message">No articles are here... yet.</div>;
  return query.data.articles.map((article) => (
    <ArticlePreview
      key={article.slug}
      article={article}
      token={token}
      canEdit={username === article.author.username}
    />
  ));
}

function ArticlePreview({
  article,
  token,
  canEdit,
}: {
  article: Article;
  token: string | null;
  canEdit: boolean;
}) {
  const favorite = useFavorite(article, token);
  return (
    <>
      <ArticleCard
        title={article.title}
        description={article.description}
        tags={article.tagList}
        author={article.author}
        favoriteCount={article.favoritesCount}
        favorited={article.favorited}
        handleFavorite={favorite.toggle}
        pending={favorite.isPending}
        href={`/article/${encodeURIComponent(article.slug)}`}
        date={article.createdAt}
      >
        {canEdit && (
          <Link to="/editor/$slug" params={{ slug: article.slug }}>
            Edit Article
          </Link>
        )}
      </ArticleCard>
      <Errors messages={[favorite.error?.message]} />
    </>
  );
}
