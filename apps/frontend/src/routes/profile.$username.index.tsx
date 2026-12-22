import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { pageSearch } from "#/components/feed";
import { ProfilePage } from "#/components/profile";

export const Route = createFileRoute("/profile/$username/")({
  validateSearch: pageSearch,
  search: { middlewares: [stripSearchParams({ page: 1 })] },
  component: Profile,
});

function Profile() {
  const { username } = Route.useParams();
  const { page } = Route.useSearch();
  const { accessToken, user } = Route.useRouteContext();

  return (
    <ProfilePage
      username={username}
      page={page}
      token={accessToken}
      currentUsername={user?.username}
    />
  );
}
