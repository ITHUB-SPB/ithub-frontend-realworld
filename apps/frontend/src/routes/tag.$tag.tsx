import { createFileRoute } from "@tanstack/react-router";
import { FeedPage, pageSearch } from "../components/feed";
export const Route = createFileRoute("/tag/$tag")({
  validateSearch: pageSearch,
  component: TagPage,
});
function TagPage() {
  return (
    <FeedPage
      user={Route.useRouteContext().user}
      tag={Route.useParams().tag}
      page={Route.useSearch().page ?? 1}
    />
  );
}
