import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { ArticleFeed, pageSearch } from "#/components/article-feed";

export const Route = createFileRoute("/")({
  validateSearch: pageSearch.extend({ feed: z.literal("following").optional().catch(undefined) }),
  beforeLoad: ({ context, search }) => {
    if (search.feed === "following" && !context.accessToken) throw redirect({ to: "/login" });
  },
  component: Home,
});

function Home() {
  const { feed, page } = Route.useSearch();
  return <ArticleFeed page={page ?? 1} following={feed === "following"} />;
}
