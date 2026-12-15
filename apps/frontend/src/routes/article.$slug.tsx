import { createFileRoute } from "@tanstack/react-router";
import { Button, Typography, Banner } from "@repo/ui";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/article/$slug")({
  loader: async ({ context, params }) => {
    return await context.queryClient.query({
      queryFn: () => context.apiClient.articles.one({ slug: params.slug }),
      queryKey: ["article", "one", params.slug],
    });
  },
  component: ArticleDetails,
});

function ArticleDetails() {
  const data = Route.useLoaderData();

  return (
    <div className="article-page">
      <Banner heading={data.article.title}>
        <div className="article-meta">
          <Link
            to="/profile/$username"
            params={{ username: data.article.author.username }}
          >
            <img
              src={
                data.article.author.image ??
                "/avatars/loadbearinghatsunemiku.jpeg"
              }
              alt=""
            />
          </Link>
          <div className="info">
            <Link
              to="/profile/$username"
              params={{ username: data.article.author.username }}
            >
              {data.article.author.username}
            </Link>
            <span className="date">
              {new Date(data.article.updatedAt).toLocaleString()}
            </span>
          </div>
          {/* <Button></Button> */}
        </div>
      </Banner>

      <p>{data?.article.description}</p>
      <p>{data?.article.body}</p>
    </div>
  );
}
