import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { FeedPage, pageSearch } from "../components/feed";
export const Route = createFileRoute("/")({
  validateSearch: pageSearch.extend({ feed: z.literal("following").optional().catch(undefined) }),
  beforeLoad: ({ search, context }) => {
    if (search.feed && !context.user) throw redirect({ to: "/login" });
  },
  component: Home,
});
function Home() {
  const { user } = Route.useRouteContext();
  const { page, feed } = Route.useSearch();
  return <FeedPage user={user} page={page ?? 1} following={feed === "following"} />;
}
