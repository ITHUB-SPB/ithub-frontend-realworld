import { createFileRoute } from "@tanstack/react-router";
import { ProfilePage } from "../components/profile";
import { pageSearch } from "../components/feed";
export const Route = createFileRoute("/profile/$username_/favorites")({
  validateSearch: pageSearch,
  component: Profile,
});
function Profile() {
  return (
    <ProfilePage
      username={Route.useParams().username}
      user={Route.useRouteContext().user}
      page={Route.useSearch().page ?? 1}
      favorites
    />
  );
}
