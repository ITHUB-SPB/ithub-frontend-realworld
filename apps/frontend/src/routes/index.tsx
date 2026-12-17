import { createFileRoute, redirect, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { useAuth } from "#/auth";
import apiClient from "#/api/client";

import * as types from "@repo/contract";
import { Navbar, TagList, Tag, ArticleCard } from "@repo/ui";

export const Route = createFileRoute("/")({
  component: Home,
  beforeLoad: async ({ context }) => {
    const user = await context.auth.ensureUser();

    if (!user) {
      throw redirect({ to: "/login" });
    }
  },
});

function Home() {
  const auth = useAuth();
  const navigate = useNavigate();

  const {
    data: articlesData,
    error: articlesError,
    isPending: articlesPending,
  } = useQuery<types.MultipleArticlesResponse>({
    queryFn: apiClient.articles.all,
    queryKey: ["article", "all"],
  });

  const {
    data: tagsData,
    error: tagsError,
    isPending: tagsPending,
  } = useQuery<types.TagsResponse>({
    queryFn: apiClient.tags.all,
    queryKey: ["tag", "all"],
  });

  if (articlesError || tagsError) {
    return (
      <div className="p-8">
        <h1 className="text-4xl font-bold">FastAPI Integration</h1>
        <p>Ошибка</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <Navbar
        user={auth.user}
        logoutFn={() => {
          auth.logout();
          navigate({ to: "/login" });
        }}
      ></Navbar>

      {!tagsPending && (
        <TagList>
          {tagsData.tags.map((tag) => (
            <Link key={tag} to="/tag/$tag" params={{ tag }}>
              <Tag label={tag} />
            </Link>
          ))}
        </TagList>
      )}

      {!articlesPending &&
        articlesData.articles.map((article) => (
          <ArticleCard
            key={article.slug}
            slug={article.slug}
            title={article.title}
            description={article.description}
            tags={article.tagList}
            author={article.author}
            favorited={article.favorited}
            favoriteCount={article.favoritesCount}
            handleFavorite={() => {}}
            editable={article.author.username === auth.user?.username}
          />
        ))}
    </div>
  );
}
