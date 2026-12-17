import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";

import * as types from "@repo/contract";
import { Navbar, ArticleCard } from "@repo/ui";

import apiClient from "#/api/client";
import { useAuth } from "#/auth";

export const Route = createFileRoute("/profile/$username_/favorites")({
  component: RouteComponent,
  beforeLoad: async ({ context }) => {
    const user = await context.auth.ensureUser();

    if (!user) {
      throw redirect({ to: "/login" });
    }
  },
});

function RouteComponent() {
  const auth = useAuth();
  const navigate = useNavigate();
  const { username } = Route.useParams();

  const { data, isPending, error } = useQuery<types.MultipleArticlesResponse>({
    queryFn: () => apiClient.articles.favorited({ username }),
    queryKey: ["articles", "favorited", username],
    retry: false,
  });

  if (isPending) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error.message}</div>;
  }

  return (
    <>
      <Navbar
        user={auth.user}
        logoutFn={() => {
          auth.logout();
          navigate({ to: "/login" });
        }}
      />

      {data.articlesCount === 0 && <i>User is not following any articles</i>}

      {data.articles.map((article) => (
        <ArticleCard
          slug={article.slug}
          title={article.title}
          description={article.description}
          tags={article.tagList}
          author={article.author}
          favoriteCount={article.favoritesCount}
          favorited={article.favorited}
          handleFavorite={() => {}}
          editable={article.author.username === auth.user?.username}
        />
      ))}
    </>
  );
}
