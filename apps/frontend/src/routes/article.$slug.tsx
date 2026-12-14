import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/article/$slug")({
  loader: async ({ context, params }) => {
    return await context.queryClient.fetchQuery({
      queryFn: () => context.apiClient.articles.one({ slug: params.slug }),
      queryKey: ["article", "one", params.slug],
    });
  },
  component: ArticleDetails,
});

function ArticleDetails() {
  const { article } = Route.useLoaderData();

  return (
    <main className="container page article-page">
      <header className="article-header">
        <h1>{article.title}</h1>
        <p className="article-description">{article.description}</p>
        <div className="article-meta">
          <img src={article.author.image || "/default-avatar.svg"} alt="" />
          <Link
            className="author"
            to="/profile/$username"
            params={{ username: article.author.username }}
          >
            {article.author.username}
          </Link>
        </div>
      </header>
      <div className="article-content">
        <p>{article.body}</p>
      </div>
    </main>
  );
}
