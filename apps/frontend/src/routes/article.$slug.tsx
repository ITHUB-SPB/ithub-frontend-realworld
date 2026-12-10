import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import * as types from "@repo/contract";
import apiClient from "#/api/client";

export const Route = createFileRoute("/article/$slug")({
  component: RouteComponent,
});

function RouteComponent() {
  const { slug } = Route.useParams();

  const { data, isPending, error } = useQuery<types.SingleArticleResponse>({
    queryFn: () => apiClient.articles.single({ slug }),
    queryKey: ["articles", "single", slug],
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
      <p>author: {data.article.author.username}</p>
      <p>title: {data.article.title}</p>
      <p>desc: {data.article.description}</p>
      <p>body: {data.article.body}</p>
      <p>created at: {new Date(data.article.createdAt).toLocaleString()}</p>
    </div>
  );
}
