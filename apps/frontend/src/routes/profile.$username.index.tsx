import { createFileRoute } from "@tanstack/react-router";
import { pageSearch } from "#/components/article-feed";
import { ProfileArticles } from "#/components/profile-articles";

export const Route = createFileRoute("/profile/$username/")({
  validateSearch: pageSearch,
  component: MyArticles,
});

function MyArticles() {
  const { username } = Route.useParams();
  const { page } = Route.useSearch();
  return <ProfileArticles username={username} page={page ?? 1} />;
}
