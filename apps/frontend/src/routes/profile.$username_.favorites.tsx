import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";

import apiClient from "#/api/client";
import * as types from "@repo/contract";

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
    <div>
      {data.articlesCount === 0 && <i>User is not following any articles</i>}

      {data.articles.map((article) => (
        <section key={article.slug}>
          <h1>{article.title}</h1>
          <p>{article.body}</p>
        </section>
      ))}
    </div>
  );
}
