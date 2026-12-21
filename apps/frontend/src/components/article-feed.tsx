import { useQuery } from "@tanstack/react-query";
import { useRouteContext } from "@tanstack/react-router";
import { Banner, NavItem, Tag, TagList } from "@repo/ui";
import { z } from "zod";
import apiClient from "#/api/client";
import { ArticleList, ArticlePagination } from "./article-list";
import { FormErrors } from "./form-layout";

export const pageSearch = z.object({
  page: z.number().int().positive().optional().catch(undefined),
});

function tagHref(tag: string) {
  return "/tag/" + encodeURIComponent(tag);
}

export function ArticleFeed({
  page,
  following = false,
  tag,
}: {
  page: number;
  following?: boolean;
  tag?: string;
}) {
  const { user, authState } = useRouteContext({ from: "__root__" });
  const token = user?.token ?? null;

  const feed = useQuery({
    queryKey: ["articles", token, { page, following, tag }],
    enabled: authState !== "loading" && (!following || Boolean(token)),
    queryFn: () =>
      following && token
        ? apiClient.articles.feed({ page, token })
        : apiClient.articles.all({ page, token, tag }),
  });

  const tags = useQuery({ queryKey: ["tags"], queryFn: apiClient.tags.all });

  function pageHref(number: number) {
    const search = new URLSearchParams();
    if (following) search.set("feed", "following");
    if (number > 1) search.set("page", String(number));
    return (tag ? tagHref(tag) : "/") + (search.size ? "?" + search.toString() : "");
  }

  return (
    <div className="home-page">
      <Banner heading="Realworld">
        <p>A place to share your knowledge.</p>
      </Banner>
      <div className="container page">
        <div className="row">
          <div className="col-xs-12 col-md-9">
            <div className="feed-toggle">
              <ul className="feed-tabs nav nav-pills outline-active">
                {user && <NavItem href="/?feed=following" label="Your Feed" isActive={following} />}
                <NavItem href="/" label="Global Feed" isActive={!following && !tag} />
                {tag && <NavItem href={tagHref(tag)} label={"#" + tag} isActive />}
              </ul>
            </div>
            {feed.isPending && (!following || authState !== "unavailable") && (
              <p role="status">Loading articles...</p>
            )}
            <FormErrors
              messages={[
                feed.error?.message,
                following && authState === "unavailable"
                  ? "Your feed is temporarily unavailable."
                  : undefined,
              ]}
            />
            {feed.data && (
              <>
                {feed.data.articles.length ? (
                  <ArticleList articles={feed.data.articles} username={user?.username} />
                ) : (
                  <div className="empty-feed-message">
                    {following ? (
                      <>
                        Your feed is empty. Browse the <a href="/">Global Feed</a> to find authors
                        to follow.
                      </>
                    ) : (
                      "No articles are here yet."
                    )}
                  </div>
                )}
                <ArticlePagination count={feed.data.articlesCount} page={page} href={pageHref} />
              </>
            )}
          </div>
          <aside className="col-xs-12 col-md-3">
            <div className="sidebar">
              <p>Popular Tags</p>
              {tags.isPending && <p role="status">Loading tags...</p>}
              <FormErrors messages={[tags.error?.message]} />
              <TagList>
                {tags.data?.tags.map((tag) => (
                  <Tag key={tag} label={tag} href={tagHref(tag)} />
                ))}
              </TagList>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
