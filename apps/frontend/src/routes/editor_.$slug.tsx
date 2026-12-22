import { createFileRoute, redirect } from "@tanstack/react-router";
import apiClient from "#/api/client";
import { Editor } from "#/components/editor";

export const Route = createFileRoute("/editor_/$slug")({
  beforeLoad: async ({ context, params }) => {
    const { user, accessToken, queryClient } = context;
    if (!user || !accessToken) throw redirect({ to: "/login" });

    const { article } = await queryClient.fetchQuery({
      queryKey: ["article", params.slug, accessToken],
      queryFn: () => apiClient.articles.one(params.slug, accessToken),
    });
    if (user.username !== article.author.username) {
      throw redirect({ to: "/article/$slug", params });
    }
    return { article, accessToken };
  },
  component: EditArticle,
});

function EditArticle() {
  const { article, accessToken } = Route.useRouteContext();
  return <Editor key={article.slug} article={article} token={accessToken} />;
}
