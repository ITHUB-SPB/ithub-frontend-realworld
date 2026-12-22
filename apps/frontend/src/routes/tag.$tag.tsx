import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { Feed, pageSearch } from "#/components/feed";

export const Route = createFileRoute("/tag/$tag")({
  validateSearch: pageSearch,
  search: { middlewares: [stripSearchParams({ page: 1 })] },
  component: Tag,
});

function Tag() {
  const { tag } = Route.useParams();
  const { page } = Route.useSearch();
  const { accessToken, user } = Route.useRouteContext();

  return <Feed tag={tag} page={page} accessToken={accessToken} username={user?.username} />;
}
