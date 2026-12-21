import { createFileRoute } from "@tanstack/react-router";
import { ArticleFeed, pageSearch } from "#/components/article-feed";

export const Route = createFileRoute("/tag/$tag")({
  validateSearch: pageSearch,
  component: TagFeed,
});

function TagFeed() {
  const { tag } = Route.useParams();
  const { page } = Route.useSearch();
  return <ArticleFeed page={page ?? 1} tag={tag} />;
}
