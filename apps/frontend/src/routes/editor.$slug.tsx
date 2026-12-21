import { createFileRoute, redirect } from "@tanstack/react-router";
import { ArticleEditor } from "#/components/article-editor";
import { FormErrors, FormLayout } from "#/components/form-layout";

export const Route = createFileRoute("/editor/$slug")({
  beforeLoad: async ({ context, params }) => {
    const { user, accessToken, apiClient, queryClient } = context;
    if (!accessToken) throw redirect({ to: "/login" });

    const [currentUser, { article }] = await Promise.all([
      user ?? apiClient.auth.me({ accessToken }).then((result) => result.user),
      queryClient.ensureQueryData({
        queryKey: ["article", accessToken, params.slug],
        queryFn: () =>
          apiClient.articles.one({ slug: params.slug, token: accessToken, role: user?.role }),
      }),
    ]);

    if (article.author.username !== currentUser.username) {
      throw redirect({ to: "/article/$slug", params });
    }

    return { article };
  },
  errorComponent: ({ error }) => (
    <FormLayout page="editor" title="Edit article">
      <FormErrors
        messages={[error instanceof Error ? error.message : "Unable to open the editor."]}
      />
    </FormLayout>
  ),
  component: EditArticle,
});

function EditArticle() {
  const { article } = Route.useRouteContext();
  return <ArticleEditor key={article.slug} article={article} />;
}
