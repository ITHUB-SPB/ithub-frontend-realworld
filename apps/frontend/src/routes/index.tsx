import { createFileRoute, redirect, stripSearchParams } from "@tanstack/react-router";
import { z } from "zod";
import { Feed, pageSearch } from "#/components/feed";

export const Route = createFileRoute("/")({
  validateSearch: pageSearch.extend({ feed: z.literal("following").optional().catch(undefined) }),
  search: { middlewares: [stripSearchParams({ page: 1 })] },
  beforeLoad: ({ context, search }) => {
    if (search.feed === "following" && !context.accessToken) throw redirect({ to: "/" });
  },
  component: Home,
});

function Home() {
  const { user, accessToken } = Route.useRouteContext();
  const search = Route.useSearch();

  return <Feed {...search} accessToken={accessToken} username={user?.username} />;
}
