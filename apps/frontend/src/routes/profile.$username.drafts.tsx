import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import apiClient from "#/api/client";
import { pageSearch } from "#/components/article-feed";
import { ArticleList, ArticlePagination } from "#/components/article-list";
import { FormErrors } from "#/components/form-layout";

export const Route = createFileRoute("/profile/$username/drafts")({
  validateSearch: pageSearch,
  beforeLoad: async ({ context, params }) => {
    if (!context.accessToken) throw redirect({ to: "/login" });
    const user =
      context.user ?? (await apiClient.auth.me({ accessToken: context.accessToken })).user;
    if (user.username !== params.username) throw redirect({ to: "/profile/$username", params });
    return { draftOwner: user };
  },
  component: MyDrafts,
});

function MyDrafts() {
  const { draftOwner } = Route.useRouteContext();
  const page = Route.useSearch().page ?? 1;
  const drafts = useQuery({
    queryKey: ["articles", "drafts", draftOwner.token, page],
    queryFn: () => apiClient.articles.drafts(page, draftOwner.token),
  });

  if (drafts.isPending) return <p role="status">Loading drafts...</p>;
  if (drafts.isError) return <FormErrors messages={[drafts.error.message]} />;
  if (!drafts.data.articles.length) return <p>No drafts awaiting moderation.</p>;

  const path = "/profile/" + encodeURIComponent(draftOwner.username) + "/drafts";

  return (
    <>
      <ArticleList articles={drafts.data.articles} username={draftOwner.username} />
      <ArticlePagination
        count={drafts.data.articlesCount}
        page={page}
        href={(number) => path + (number > 1 ? "?page=" + number : "")}
      />
    </>
  );
}
