import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import * as z from "zod";

import { useAuth } from "#/auth";
import apiClient from "#/api/client";
import * as types from "@repo/contract";

import { Navbar, ArticleCard, Button } from "@repo/ui";

export const Route = createFileRoute("/tag/$tag")({
  component: RouteComponent,
  validateSearch: z.object({ page: z.number().positive().int().default(1) }),
  beforeLoad: async ({ context }) => {
    const user = await context.auth.ensureUser();

    if (!user) {
      throw redirect({ to: "/login" });
    }
  },
});

function RouteComponent() {
  const auth = useAuth();
  const { tag } = Route.useParams();
  const searchParams = Route.useSearch();

  const { data, isPending, error } = useQuery<types.MultipleArticlesResponse>({
    queryFn: () => apiClient.articles.byTag({ tag, page: searchParams.page }),
    queryKey: ["article", "byTag", tag, { page: searchParams.page }],
  });

  if (isPending) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error.message}</div>;
  }

  return (
    <>
      <Navbar user={auth.user}></Navbar>

      {data.articles.map((article) => (
        <ArticleCard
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

      <section style={{ display: "flex", gap: "10px" }}>
        {Array.from(
          { length: Math.ceil(data.articlesCount / 5) },
          (_value, index) => index + 1,
        ).map((value) => (
          <Link to="." key={value} search={{ page: value }}>
            <Button kind="primary" filled={searchParams.page === value}>
              {value}
            </Button>
          </Link>
        ))}
      </section>
    </>
  );
}
