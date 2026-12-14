import { createFileRoute } from "@tanstack/react-router";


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

  return(
    <main>
      <h2>{data?.article.title}</h2>
      <p>{data?.article.description}</p>
      <p>{data?.article.body}</p>
    </main>
  );
}
