import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/article/$slug")({
  component: ArticleDetails,
});

function ArticleDetails() {
  const { slug } = Route.useParams();

  return <div>{slug}</div>;
}
