import { createFileRoute, redirect } from "@tanstack/react-router";
import api from "../api/client";
import { requireUser } from "../auth";
import { Editor } from "../components/editor";
import { Errors } from "../components/forms";
export const Route = createFileRoute("/editor_/$slug")({
  beforeLoad: async ({ context, params }) => {
    const { user } = requireUser({ context });
    const { article } = await api.articles.one(params.slug, user.token);
    if (article.author.username !== user.username) throw redirect({ to: "/article/$slug", params });
    return { user, article };
  },
  errorComponent: ({ error }) => (
    <div className="container page">
      <Errors error={error instanceof Error ? error : new Error(String(error))} />
    </div>
  ),
  component: Edit,
});
function Edit() {
  const { user, article } = Route.useRouteContext();
  return <Editor key={article.slug} article={article} token={user.token} />;
}
