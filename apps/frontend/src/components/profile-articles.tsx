import { useRouteContext } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import apiClient from "#/api/client";
import { ArticleList, ArticlePagination } from "./article-list";
import { FormErrors } from "./form-layout";

export function ProfileArticles({
  username,
  page,
  favorites = false,
}: {
  username: string;
  page: number;
  favorites?: boolean;
}) {
  const { user } = useRouteContext({ from: "__root__" });
  const token = user?.token ?? null;
  const articles = useQuery({
    queryKey: ["articles", token, { username, favorites, page }],
    queryFn: () => apiClient.articles.byProfile(username, favorites, token, page),
  });

  if (articles.isPending) return <p role="status">Loading articles...</p>;
  if (articles.isError) return <FormErrors messages={[articles.error.message]} />;
  if (!articles.data.articles.length)
    return <div className="empty-feed-message">No articles are here yet.</div>;

  const path = "/profile/" + encodeURIComponent(username) + (favorites ? "/favorites" : "");

  return (
    <>
      <ArticleList articles={articles.data.articles} username={user?.username} />
      <ArticlePagination
        count={articles.data.articlesCount}
        page={page}
        href={(number) => path + (number > 1 ? "?page=" + number : "")}
      />
    </>
  );
}
